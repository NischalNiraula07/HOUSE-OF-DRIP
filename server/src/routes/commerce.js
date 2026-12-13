import express from 'express';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import Order from '../models/Order.js';
import Inquiry from '../models/Inquiry.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

router.get('/orders', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json([]);
  res.json(await Order.find().sort({ createdAt: -1 }));
});

router.put('/orders/:id/status', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status: req.body.status } }, { new: true, runValidators: true });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

router.post('/checkout', async (req, res) => {
  if (!req.body.customer?.name || !req.body.customer?.email || !Array.isArray(req.body.items) || !req.body.items.length) {
    return res.status(400).json({ message: 'Customer and order items are required' });
  }
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });

  try {
    const sanitizedItems = req.body.items.map((item) => ({
      ...item,
      product: mongoose.isValidObjectId(item.product) ? item.product : undefined,
    }));
    const order = await new Order({ ...req.body, items: sanitizedItems, status: 'Pending', paymentMethod: stripe ? 'Stripe' : 'Manual' }).save();

    if (!stripe) {
      return res.status(201).json({ mode: 'manual', order });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: req.body.customer.email,
      line_items: req.body.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(Number(item.price) * 100),
          product_data: { name: item.name, metadata: { size: item.size || '' } },
        },
      })),
      success_url: `${clientUrl}/cart?checkout=success&order=${order._id}`,
      cancel_url: `${clientUrl}/cart?checkout=cancelled`,
      metadata: { orderId: String(order._id) },
    });
    return res.status(201).json({ mode: 'stripe', url: session.url, order });
  } catch (error) {
    return res.status(400).json({ message: 'Checkout could not be created', error: error.message });
  }
});

router.post('/orders', async (req, res) => {
  if (!req.body.customer?.name || !req.body.customer?.email || !Array.isArray(req.body.items) || !req.body.items.length) return res.status(400).json({ message: 'Customer and order items are required' });
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const order = await new Order(req.body).save();
  res.status(201).json(order);
});

router.post('/inquiries', async (req, res) => {
  if (!req.body.name || !req.body.email || !req.body.message) return res.status(400).json({ message: 'Name, email and message are required' });
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const inquiry = await new Inquiry(req.body).save();
  res.status(201).json(inquiry);
});

router.get('/inquiries', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json([]);
  res.json(await Inquiry.find().sort({ createdAt: -1 }));
});

router.put('/inquiries/:id', requireAdmin, async (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Database unavailable' });
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(inquiry);
});

export default router;
