const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { sendSuccess, sendError, sendValidationError, sendPaginatedSuccess } = require('../utils/responseHandler');
const { validateOrderInput } = require('../utils/validators');

// Create new order
router.post('/', async (req, res) => {
  try {
    const { user, orderItems, shippingAddress, paymentMethod, subtotal, shippingCost, tax, totalAmount } = req.body;
    const authenticatedUserId = req.userId;

    // Validation
    const errors = [];
    
    if (!user) {
      errors.push('User ID is required');
    } else if (user !== authenticatedUserId) {
      // Security check: verify user is only creating orders for themselves
      return sendError(res, 'Not authorized to create orders for another user', 403);
    }
    
    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      errors.push('Order must contain at least one item');
    }
    
    if (!shippingAddress || typeof shippingAddress !== 'object') {
      errors.push('Valid shipping address is required');
    }
    
    if (!paymentMethod || paymentMethod.trim().length === 0) {
      errors.push('Payment method is required');
    }
    
    if (!totalAmount || totalAmount <= 0) {
      errors.push('Valid total amount is required');
    }

    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const order = await Order.create({
      user,
      orderItems,
      shippingAddress,
      paymentMethod,
      subtotal: subtotal || 0,
      shippingCost: shippingCost || 0,
      tax: tax || 0,
      totalAmount
    });

    sendSuccess(res, order, 'Order created successfully! You will receive a confirmation email soon.', 201);
  } catch (error) {
    console.error('Order creation error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    sendError(res, 'Failed to create order. Please try again.', 400, error);
  }
});

// Get all orders (for admin)
router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) {
      query.orderStatus = status;
    }

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const totalOrders = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('orderItems.product')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    sendPaginatedSuccess(res, orders, {
      total: totalOrders,
      page: pageNum,
      pages: Math.ceil(totalOrders / limitNum),
      limit: limitNum
    }, 'Orders retrieved successfully');
  } catch (error) {
    console.error('Orders fetch error:', error);
    sendError(res, 'Failed to retrieve orders.', 500, error);
  }
});

// Get user's orders
router.get('/user/:userId', async (req, res) => {
  try {
    // Validate user ID format
    if (!req.params.userId.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid user ID format.', 400);
    }

    const orders = await Order.find({ user: req.params.userId })
      .populate('orderItems.product')
      .sort({ createdAt: -1 });

    sendSuccess(res, orders, `Found ${orders.length} order${orders.length !== 1 ? 's' : ''}`);
  } catch (error) {
    console.error('User orders fetch error:', error);
    sendError(res, 'Failed to retrieve your orders.', 500, error);
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid order ID format.', 400);
    }

    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('orderItems.product');

    if (!order) {
      return sendError(res, 'Order not found. It may have been deleted.', 404);
    }

    sendSuccess(res, order, 'Order details retrieved successfully');
  } catch (error) {
    console.error('Order fetch error:', error);
    sendError(res, 'Failed to retrieve order.', 500, error);
  }
});

// Update order status
router.put('/:id', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid order ID format.', 400);
    }

    const { orderStatus, paymentStatus, trackingNumber } = req.body;

    // Validate status values
    const validOrderStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const validPaymentStatuses = ['pending', 'completed', 'failed', 'refunded'];

    if (orderStatus && !validOrderStatuses.includes(orderStatus)) {
      return sendError(res, `Order status must be one of: ${validOrderStatuses.join(', ')}`, 400);
    }

    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return sendError(res, `Payment status must be one of: ${validPaymentStatuses.join(', ')}`, 400);
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: orderStatus || undefined,
        paymentStatus: paymentStatus || undefined,
        trackingNumber: trackingNumber || undefined
      },
      { new: true, runValidators: true }
    );

    if (!order) {
      return sendError(res, 'Order not found.', 404);
    }

    sendSuccess(res, order, 'Order updated successfully!');
  } catch (error) {
    console.error('Order update error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    sendError(res, 'Failed to update order.', 400, error);
  }
});

// Delete order
router.delete('/:id', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid order ID format.', 400);
    }

    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return sendError(res, 'Order not found.', 404);
    }

    sendSuccess(res, { id: order._id, orderNumber: order._id }, 'Order deleted successfully!');
  } catch (error) {
    console.error('Order deletion error:', error);
    sendError(res, 'Failed to delete order.', 500, error);
  }
});

module.exports = router;
