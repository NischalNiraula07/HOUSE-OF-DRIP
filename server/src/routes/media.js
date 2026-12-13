import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import mongoose from 'mongoose';
import MediaAsset from '../models/MediaAsset.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const uploadDir = path.resolve(process.cwd(), 'public/uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-').toLowerCase();
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 }, fileFilter: (_, file, cb) => cb(null, /^image\//.test(file.mimetype) || /^video\//.test(file.mimetype)) });

router.get('/assets', async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json([]);
  res.json(await MediaAsset.find().sort({ createdAt: -1 }));
});

router.post('/upload', requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'A valid image or video file is required' });
  const url = `/uploads/${req.file.filename}`;
  if (mongoose.connection.readyState !== 1) return res.status(201).json({ name: req.file.originalname, url, alt: '', tags: [], mimeType: req.file.mimetype, size: req.file.size });
  const asset = await new MediaAsset({ name: req.file.originalname, url, alt: req.body.alt || '', tags: req.body.tags ? String(req.body.tags).split(',').map((tag) => tag.trim()).filter(Boolean) : [], mimeType: req.file.mimetype, size: req.file.size }).save();
  res.status(201).json(asset);
});

router.put('/assets/:id', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const asset = await MediaAsset.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!asset) return res.status(404).json({ message: 'Asset not found' });
  res.json(asset);
});

router.delete('/assets/:id', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const asset = await MediaAsset.findById(req.params.id);
  if (!asset) return res.status(404).json({ message: 'Asset not found' });
  const filePath = path.resolve(process.cwd(), `public${asset.url}`);
  if (asset.url.startsWith('/uploads/') && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  await asset.deleteOne();
  res.json({ message: 'Asset deleted' });
});

export default router;
