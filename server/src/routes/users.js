import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Enterprise from '../models/Enterprise.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(auth, adminOnly);

router.get('/', async (req, res) => {
  res.json(await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  const { username, password } = req.body;
  if (!username?.trim() || !password || password.length < 4) {
    return res.status(400).json({ message: 'Enter a username and a password of at least 4 characters' });
  }
  if (await User.exists({ username: username.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'This username is already taken' });
  }
  const user = await User.create({ username, password: await bcrypt.hash(password, 10), role: 'user' });
  res.status(201).json({ _id: user._id, username: user.username, role: user.role });
});

router.put('/:id/password', async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 4) return res.status(400).json({ message: 'Password must be at least 4 characters' });
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'user' },
    { password: await bcrypt.hash(password, 10), $inc: { tokenVersion: 1 } }
  );
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'Password changed' });
});

router.delete('/:id', async (req, res) => {
  if (await Enterprise.exists({ user_id: req.params.id })) {
    return res.status(400).json({ message: 'This user still has enterprises. Delete them first.' });
  }
  const user = await User.findOneAndDelete({ _id: req.params.id, role: 'user' });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
});

export default router;
