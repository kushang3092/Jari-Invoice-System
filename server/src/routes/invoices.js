import { Router } from 'express';
import Invoice from '../models/Invoice.js';
import Enterprise from '../models/Enterprise.js';
import Party from '../models/Party.js';
import Counter from '../models/Counter.js';
import { auth } from '../middleware/auth.js';
import { calcTotals } from '../utils/calc.js';

const router = Router();
router.use(auth);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function lastInvoiceNumber(enterpriseId, userId) {
  const [counter, latestInvoice] = await Promise.all([
    Counter.findById(String(enterpriseId)).select('seq').lean(),
    Invoice.findOne({ enterprise_id: enterpriseId, user_id: userId })
      .sort({ invoiceNumber: -1 })
      .select('invoiceNumber')
      .lean(),
  ]);
  return Math.max(counter?.seq || 0, latestInvoice?.invoiceNumber || 0);
}

// List own invoices. Optional filters: ?enterprise_id=...&q=party name or invoice number
router.get('/', async (req, res) => {
  const filter = { user_id: req.user.id };
  if (req.query.enterprise_id) filter.enterprise_id = req.query.enterprise_id;
  const q = (req.query.q || '').trim();
  if (q) {
    const or = [{ 'partySnapshot.name': { $regex: escapeRegex(q), $options: 'i' } }];
    if (/^\d+$/.test(q)) or.push({ invoiceNumber: Number(q) });
    filter.$or = or;
  }
  res.json(await Invoice.find(filter).sort({ date: -1, invoiceNumber: -1 }).limit(500));
});

router.get('/next-number', async (req, res) => {
  const ent = await Enterprise.findOne({ _id: req.query.enterprise_id, user_id: req.user.id });
  if (!ent) return res.status(400).json({ message: 'Select a valid enterprise' });
  res.json({ nextNumber: (await lastInvoiceNumber(ent._id, req.user.id)) + 1 });
});

router.put('/:id', async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, user_id: req.user.id });
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

  const party = await Party.findOne({ _id: req.body.consumer_id, user_id: req.user.id });
  if (!party) return res.status(400).json({ message: 'Select a valid party' });
  if (!Array.isArray(req.body.items)) return res.status(400).json({ message: 'Add at least one product' });

  const rows = req.body.items
    .filter((i) => i && typeof i.description === 'string' && i.description.trim())
    .map((i) => ({
      description: i.description.trim(),
      hsn: typeof i.hsn === 'string' ? i.hsn.trim() : '',
      quantity: Number(i.quantity) || 0,
      unit: typeof i.unit === 'string' ? i.unit.trim() : '',
      rate: Number(i.rate) || 0,
    }));
  if (!rows.length) return res.status(400).json({ message: 'Add at least one product' });

  const date = req.body.date ? new Date(req.body.date) : invoice.date;
  if (Number.isNaN(date.getTime())) return res.status(400).json({ message: 'Enter a valid invoice date' });

  const totals = calcTotals(rows);
  invoice.set({
    consumer_id: party._id,
    date,
    parcels: Number(req.body.parcels) || 1,
    ...totals,
    partySnapshot: {
      name: party.name,
      address: party.address,
      gstNumber: party.gstNumber,
      placeOfSupply: party.placeOfSupply,
    },
  });
  await invoice.save();
  res.json(invoice);
});

router.get('/:id', async (req, res) => {
  const inv = await Invoice.findOne({ _id: req.params.id, user_id: req.user.id });
  if (!inv) return res.status(404).json({ message: 'Invoice not found' });
  res.json(inv);
});

router.post('/', async (req, res) => {
  const { enterprise_id, consumer_id, date, parcels, items, invoiceNumber: requestedNumber } = req.body;

  const [ent, party] = await Promise.all([
    Enterprise.findOne({ _id: enterprise_id, user_id: req.user.id }),
    Party.findOne({ _id: consumer_id, user_id: req.user.id }),
  ]);
  if (!ent || !party) return res.status(400).json({ message: 'Select a valid enterprise and party' });

  const rows = (items || [])
    .filter((i) => i.description?.trim())
    .map((i) => ({
      description: i.description.trim(),
      hsn: (i.hsn || '').trim(),
      quantity: Number(i.quantity) || 0,
      unit: (i.unit || '').trim(),
      rate: Number(i.rate) || 0,
    }));
  if (!rows.length) return res.status(400).json({ message: 'Add at least one product' });

  const totals = calcTotals(rows);
  const counterId = String(ent._id);
  const lastNumber = await lastInvoiceNumber(ent._id, req.user.id);
  let invoiceNumber;

  if (requestedNumber === undefined) {
    await Counter.findOneAndUpdate(
      { _id: counterId },
      { $max: { seq: lastNumber } },
      { upsert: true, new: true, setDefaultsOnInsert: false }
    );
    const counter = await Counter.findOneAndUpdate({ _id: counterId }, { $inc: { seq: 1 } }, { new: true });
    invoiceNumber = counter.seq;
  } else {
    const expectedNumber = Number(requestedNumber);
    if (!Number.isSafeInteger(expectedNumber) || expectedNumber < 1) {
      return res.status(400).json({ message: 'Invoice number must be a positive integer' });
    }

    const nextNumber = lastNumber + 1;
    if (expectedNumber !== nextNumber) {
      return res.status(409).json({
        message: `Invoice number is no longer available. The next number is ${nextNumber}.`,
        nextNumber,
      });
    }

    await Counter.findOneAndUpdate(
      { _id: counterId },
      { $max: { seq: lastNumber } },
      { upsert: true, new: true, setDefaultsOnInsert: false }
    );
    const counter = await Counter.findOneAndUpdate(
      { _id: counterId, seq: expectedNumber - 1 },
      { $inc: { seq: 1 } },
      { new: true }
    );
    if (!counter) {
      const nextAvailableNumber = (await lastInvoiceNumber(ent._id, req.user.id)) + 1;
      return res.status(409).json({
        message: `Invoice number is no longer available. The next number is ${nextAvailableNumber}.`,
        nextNumber: nextAvailableNumber,
      });
    }
    invoiceNumber = counter.seq;
  }

  const invoice = await Invoice.create({
    invoiceNumber,
    enterprise_id: ent._id,
    consumer_id: party._id,
    user_id: req.user.id,
    date: date ? new Date(date) : new Date(),
    parcels: Number(parcels) || 1,
    ...totals,
    enterpriseSnapshot: {
      name: ent.name, address: ent.address, email: ent.email,
      mobiles: ent.mobiles, gstNumber: ent.gstNumber, bank: ent.bank,
    },
    partySnapshot: {
      name: party.name,
      address: party.address,
      gstNumber: party.gstNumber,
      placeOfSupply: party.placeOfSupply,
    },
  });
  res.status(201).json(invoice);
});

export default router;
