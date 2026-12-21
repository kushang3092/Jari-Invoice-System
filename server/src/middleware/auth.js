import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please login' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, username }
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please login again' });
  }
};

export const adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin only' });
