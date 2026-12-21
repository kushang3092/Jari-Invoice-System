import { Router } from 'express';
import Enterprise from '../models/Enterprise.js';
import Invoice from '../models/Invoice.js';
import User from '../models/User.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(auth);

const clean = (b) => ({
  name: b.name,
  address: b.address,
  email: b.email,
  mobiles: (Array.isArray(b.mobiles) ? b.mobiles : String(b.mobiles || '').split(','))
    .map((m) => m.trim())
    .filter(Boolean),
  gstNumber: b.gstNumber,
  bank: b.bank || {},
  user_id: b.user_id,
});

// Admin sees all enterprises, a user sees only the ones assigned to them
router.get('/', async (req, res) => {
  if (req.user.role === 'admin') {
    return res.json(await Enterprise.find().populate('user_id', 'username').sort({ name: 1 }));
  }
  res.json(await Enterprise.find({ user_id: req.user.id }).sort({ name: 1 }));
});

router.post('/', adminOnly, async (req, res) => {
  const data = clean(req.body);
  if (!data.name?.trim() || !data.address?.trim() || !data.gstNumber?.trim() || !data.user_id) {
    return res.status(400).json({ message: 'Name, address, GST number and user are required' });
  }
  if (!(await User.exists({ _id: data.user_id, role: 'user' }))) return res.status(400).json({ message: 'Select a valid user' });
  res.status(201).json(await Enterprise.create(data));
});

router.put('/:id', adminOnly, async (req, res) => {
  const data = clean(req.body);
  const ent = await Enterprise.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!ent) return res.status(404).json({ message: 'Enterprise not found' });
  res.json(ent);
});

router.delete('/:id', adminOnly, async (req, res) => {
  if (await Invoice.exists({ enterprise_id: req.params.id })) {
    return res.status(400).json({ message: 'This enterprise already has invoices and cannot be deleted' });
  }
  await Enterprise.findByIdAndDelete(req.params.id);
  res.json({ message: 'Enterprise deleted' });
});

export default router;
