import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const auth = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please login' });

  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Session expired, please login again' });
  }

  if (!claims || typeof claims !== 'object' || !claims.id) {
    return res.status(401).json({ message: 'Invalid session, please login again' });
  }

  const user = await User.findById(claims.id).select('username role tokenVersion').lean();
  if (!user || (claims.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    return res.status(401).json({ message: 'Session expired, please login again' });
  }

  req.user = { id: String(user._id), username: user.username, role: user.role };
  next();
};

export const adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin only' });
