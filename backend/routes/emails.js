const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const emailService = require('../services/emailService');
const User = require('../models/User');
const Order = require('../models/Order');

// In-memory queue for async email processing
class EmailQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
  }

  async add(task) {
    this.queue.push(task);
    if (!this.processing) {
      this.process();
    }
  }

  async process() {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;
    while (this.queue.length > 0) {
      const task = this.queue.shift();
      try {
        await task.execute();
        console.log(`✅ Email task completed: ${task.name}`);
      } catch (error) {
        console.error(`❌ Email task failed: ${task.name}`, error.message);
      }
    }
    this.processing = false;
  }
}

const emailQueue = new EmailQueue();

/**
 * POST /api/emails/send-welcome
 * Send welcome email to new user
 * Body: { userId }
 */
router.post('/send-welcome', verifyToken, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: 'welcome-email',
      execute: () => emailService.sendWelcomeEmail(user)
    });

    res.json({ success: true, message: 'Welcome email queued for delivery' });
  } catch (error) {
    console.error('Error queueing welcome email:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/emails/send-order-confirmation
 * Send order confirmation email
 * Body: { orderId }
 */
router.post('/send-order-confirmation', async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' });
    }

    const order = await Order.findById(orderId).populate('userId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const user = order.userId;
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: `order-confirmation-${orderId}`,
      execute: () => emailService.sendOrderConfirmation(user, order)
    });

    res.json({ success: true, message: 'Order confirmation email queued' });
  } catch (error) {
    console.error('Error queueing order confirmation:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/emails/send-password-reset
 * Send password reset email
 * Body: { userId, resetToken }
 */
router.post('/send-password-reset', async (req, res) => {
  try {
    const { userId, resetToken } = req.body;

    if (!userId || !resetToken) {
      return res.status(400).json({ error: 'userId and resetToken are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: `password-reset-${userId}`,
      execute: () => emailService.sendPasswordReset(user, resetToken)
    });

    res.json({ success: true, message: 'Password reset email queued' });
  } catch (error) {
    console.error('Error queueing password reset:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/emails/send-shipping-notification
 * Send shipping notification email
 * Body: { orderId, trackingNumber }
 */
router.post('/send-shipping-notification', verifyToken, async (req, res) => {
  try {
    const { orderId, trackingNumber } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' });
    }

    const order = await Order.findById(orderId).populate('userId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const user = order.userId;
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: `shipping-notification-${orderId}`,
      execute: () => emailService.sendShippingNotification(user, order, trackingNumber)
    });

    res.json({ success: true, message: 'Shipping notification email queued' });
  } catch (error) {
    console.error('Error queueing shipping notification:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/emails/send-order-cancellation
 * Send order cancellation email
 * Body: { orderId, reason }
 */
router.post('/send-order-cancellation', verifyToken, async (req, res) => {
  try {
    const { orderId, reason } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' });
    }

    const order = await Order.findById(orderId).populate('userId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const user = order.userId;
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: `order-cancellation-${orderId}`,
      execute: () => emailService.sendOrderCancellation(user, order, reason)
    });

    res.json({ success: true, message: 'Order cancellation email queued' });
  } catch (error) {
    console.error('Error queueing order cancellation:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/emails/send-custom
 * Send custom notification email
 * Body: { to, subject, template, variables }
 */
router.post('/send-custom', verifyToken, async (req, res) => {
  try {
    const { to, subject, template, variables = {} } = req.body;

    if (!to || !subject || !template) {
      return res.status(400).json({ error: 'to, subject, and template are required' });
    }

    // Queue email for async processing
    await emailQueue.add({
      name: `custom-${Date.now()}`,
      execute: () => emailService.sendNotification(to, subject, template, variables)
    });

    res.json({ success: true, message: 'Custom email queued' });
  } catch (error) {
    console.error('Error queueing custom email:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/emails/verify
 * Verify email service connection
 */
router.get('/verify', async (req, res) => {
  try {
    const isConnected = await emailService.verifyConnection();
    if (isConnected) {
      res.json({ success: true, message: 'Email service is configured and working' });
    } else {
      res.status(500).json({ success: false, error: 'Email service verification failed' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/emails/queue-status
 * Get email queue status
 */
router.get('/queue-status', (req, res) => {
  res.json({
    success: true,
    queue: {
      pending: emailQueue.queue.length,
      processing: emailQueue.processing,
      tasks: emailQueue.queue.map(task => task.name)
    }
  });
});

module.exports = { router: router, emailQueue };
