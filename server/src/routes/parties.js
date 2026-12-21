import { Router } from 'express';
import Party from '../models/Party.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

const pick = (b) => ({
  name: b.name,
  address: b.address,
  gstNumber: b.gstNumber || '',
  placeOfSupply: b.placeOfSupply || '',
});
const valid = (d) => d.name?.trim() && d.address?.trim();

router.get('/', async (req, res) => {
  res.json(await Party.find({ user_id: req.user.id }).sort({ name: 1 }));
});

router.post('/', async (req, res) => {
  const data = pick(req.body);
  if (!valid(data)) return res.status(400).json({ message: 'Party name and address are required' });
  res.status(201).json(await Party.create({ ...data, user_id: req.user.id }));
});

router.put('/:id', async (req, res) => {
  const data = pick(req.body);
  if (!valid(data)) return res.status(400).json({ message: 'Party name and address are required' });
  const party = await Party.findOneAndUpdate({ _id: req.params.id, user_id: req.user.id }, data, { new: true });
  if (!party) return res.status(404).json({ message: 'Party not found' });
  res.json(party);
});

router.delete('/:id', async (req, res) => {
  const party = await Party.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!party) return res.status(404).json({ message: 'Party not found' });
  res.json({ message: 'Party deleted' });
});

export default router;
