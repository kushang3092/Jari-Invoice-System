import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { username = '', password = '' } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter a valid username and password' });
  }
  const user = await User.findOne({ username: username.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong username or password' });
  }
  const payload = {
    id: user._id,
    role: user.role,
    username: user.username,
    tokenVersion: user.tokenVersion ?? 0,
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
});

router.get('/me', auth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
