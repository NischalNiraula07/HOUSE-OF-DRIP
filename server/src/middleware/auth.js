import jwt from 'jsonwebtoken';

export const requireAdmin = (req, res, next) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ message: 'Server authentication is not configured' });
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Admin authentication required' });
  try {
    req.admin = jwt.verify(token, secret);
    next();
  } catch (_) {
    res.status(401).json({ message: 'Invalid or expired admin session' });
  }
};
