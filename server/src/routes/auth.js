import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import AdminUser from '../models/AdminUser.js';

const router = express.Router();

const getJwtSecret = () => process.env.JWT_SECRET;

router.post('/login', async (req, res) => {
  if (!getJwtSecret()) return res.status(500).json({ message: 'Server authentication is not configured' });
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const user = await AdminUser.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
  const token = jwt.sign({ sub: user._id, role: user.role, email: user.email }, getJwtSecret(), { expiresIn: '12h' });
  res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
});

router.post('/bootstrap', async (req, res) => {
  const bootstrapSecret = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!bootstrapSecret || req.get('x-admin-bootstrap-secret') !== bootstrapSecret) {
    return res.status(403).json({ message: 'Admin bootstrap is disabled' });
  }
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  if (await AdminUser.countDocuments()) return res.status(409).json({ message: 'Admin account already exists' });
  const email = String(req.body.email || '').toLowerCase();
  const password = String(req.body.password || '');
  if (!email || password.length < 12) return res.status(400).json({ message: 'A valid email and password of at least 12 characters are required' });
  const user = await new AdminUser({ name: req.body.name || 'House of Drip Admin', email, passwordHash: await bcrypt.hash(password, 12), role: 'owner' }).save();
  res.status(201).json({ name: user.name, email: user.email, role: user.role });
});

export default router;
