const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { verifyToken } = require('../middleware/auth');
const requestMetadata = require('../middleware/requestMetadata');

// Middleware to extract client IP
const getClientIp = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    req.ip;
};

// Track event (public endpoint with IP logging)
router.post('/track', requestMetadata, async (req, res) => {
  try {
    const { eventType, productId, orderId, page, searchQuery, duration } = req.body;

    // Validate event type
    const validEvents = ['product_view', 'product_purchase', 'user_signup', 'user_login', 'cart_add', 'cart_remove', 'wishlist_add', 'search', 'page_view'];
    if (!eventType || !validEvents.includes(eventType)) {
      return res.status(400).json({ error: 'Invalid event type' });
    }

    // Create analytics record
    const analytics = new Analytics({
      eventType,
      userId: req.user?._id,
      productId: productId || null,
      orderId: orderId || null,
      page: page || req.headers.referer,
      searchQuery: searchQuery || null,
      userAgent: req.headers['user-agent'],
      ip: getClientIp(req),
      duration: duration || 0,
      timestamp: new Date()
    });

    await analytics.save();

    res.status(201).json({
      success: true,
      message: 'Event tracked successfully',
      eventId: analytics._id
    });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard stats (admin only)
router.get('/dashboard', verifyToken, async (req, res) => {
  try {
    // Check admin role
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Get key metrics
    const [
      totalEvents,
      purchaseEvents,
      uniqueUsers,
      uniqueVisitors,
      avgSessionDuration,
      topProducts,
      topPages,
      eventsTrend,
      usersTrend,
      revenueTrend
    ] = await Promise.all([
      // Total events (30 days)
      Analytics.countDocuments({ timestamp: { $gte: thirtyDaysAgo } }),

      // Purchase events (30 days)
      Analytics.countDocuments({
        eventType: 'product_purchase',
        timestamp: { $gte: thirtyDaysAgo }
      }),

      // Unique users (30 days)
      Analytics.collection.aggregate([
        { $match: { userId: { $exists: true, $ne: null }, timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$userId' } },
        { $count: 'total' }
      ]).toArray(),

      // Unique visitors by IP (7 days)
      Analytics.collection.aggregate([
        { $match: { timestamp: { $gte: sevenDaysAgo } } },
        { $group: { _id: '$ip' } },
        { $count: 'total' }
      ]).toArray(),

      // Average session duration
      Analytics.collection.aggregate([
        { $match: { duration: { $gt: 0 }, timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: null, avg: { $avg: '$duration' } } }
      ]).toArray(),

      // Top 5 most viewed products (30 days)
      Analytics.collection.aggregate([
        { $match: { eventType: 'product_view', productId: { $exists: true }, timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$productId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
        { $project: { productId: '$_id', views: '$count', name: { $arrayElemAt: ['$product.name', 0] }, _id: 0 } }
      ]).toArray(),

      // Top 5 pages (30 days)
      Analytics.collection.aggregate([
        { $match: { page: { $exists: true }, timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$page', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { page: '$_id', views: '$count', _id: 0 } }
      ]).toArray(),

      // Events trend (last 30 days, daily)
      Analytics.collection.aggregate([
        { $match: { timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', count: '$count', _id: 0 } }
      ]).toArray(),

      // Users trend (last 30 days, daily)
      Analytics.collection.aggregate([
        { $match: { eventType: 'user_signup', timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', signups: '$count', _id: 0 } }
      ]).toArray(),

      // Revenue trend from orders (last 30 days, daily)
      Order.collection.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' } } },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', revenue: '$revenue', _id: 0 } }
      ]).toArray()
    ]);

    res.json({
      success: true,
      stats: {
        // Summary metrics
        summary: {
          totalEvents,
          purchaseConversion: totalEvents > 0 ? ((purchaseEvents / totalEvents) * 100).toFixed(2) : 0,
          uniqueUsers: uniqueUsers[0]?.total || 0,
          uniqueVisitors: uniqueVisitors[0]?.total || 0,
          avgSessionDuration: Math.round(avgSessionDuration[0]?.avg || 0)
        },
        // Top items
        topProducts: topProducts || [],
        topPages: topPages || [],
        // Trends
        eventsTrend: eventsTrend || [],
        usersTrend: usersTrend || [],
        revenueTrend: revenueTrend || []
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get events by type (admin only)
router.get('/events/:type', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { type } = req.params;
    const { days = 30, limit = 100, skip = 0 } = req.query;

    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

    const events = await Analytics.find({
      eventType: type,
      timestamp: { $gte: since }
    })
      .populate('userId', 'email name')
      .populate('productId', 'name')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Analytics.countDocuments({
      eventType: type,
      timestamp: { $gte: since }
    });

    res.json({
      success: true,
      events,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user activity analytics (admin only)
router.get('/users/:userId', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId } = req.params;
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const userActivity = await Analytics.find({
      userId,
      timestamp: { $gte: sevenDaysAgo }
    })
      .populate('productId', 'name')
      .sort({ timestamp: -1 });

    const summary = await Analytics.collection.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), timestamp: { $gte: sevenDaysAgo } } },
      { $group: {
        _id: '$eventType',
        count: { $sum: 1 }
      }}
    ]).toArray();

    res.json({
      success: true,
      activity: userActivity,
      summary
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product analytics (admin only)
router.get('/products/:productId', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { productId } = req.params;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      views,
      purchases,
      addedToCart,
      addedToWishlist,
      viewsByDay
    ] = await Promise.all([
      Analytics.countDocuments({
        productId,
        eventType: 'product_view',
        timestamp: { $gte: thirtyDaysAgo }
      }),
      Analytics.countDocuments({
        productId,
        eventType: 'product_purchase',
        timestamp: { $gte: thirtyDaysAgo }
      }),
      Analytics.countDocuments({
        productId,
        eventType: 'cart_add',
        timestamp: { $gte: thirtyDaysAgo }
      }),
      Analytics.countDocuments({
        productId,
        eventType: 'wishlist_add',
        timestamp: { $gte: thirtyDaysAgo }
      }),
      Analytics.collection.aggregate([
        { $match: { productId: new mongoose.Types.ObjectId(productId), timestamp: { $gte: thirtyDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', views: '$count', _id: 0 } }
      ]).toArray()
    ]);

    const conversionRate = views > 0 ? ((purchases / views) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      analytics: {
        views,
        purchases,
        addedToCart,
        addedToWishlist,
        conversionRate,
        viewsByDay
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get search analytics (admin only)
router.get('/search', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { days = 30, limit = 10 } = req.query;
    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

    const topSearches = await Analytics.collection.aggregate([
      { $match: { eventType: 'search', timestamp: { $gte: since } } },
      { $group: { _id: '$searchQuery', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      { $project: { query: '$_id', count: '$count', _id: 0 } }
    ]).toArray();

    res.json({
      success: true,
      topSearches
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export analytics data (admin only)
router.get('/export', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { from, to, format = 'json' } = req.query;

    const query = {};
    if (from || to) {
      query.timestamp = {};
      if (from) query.timestamp.$gte = new Date(from);
      if (to) query.timestamp.$lte = new Date(to);
    }

    const data = await Analytics.find(query)
      .lean()
      .sort({ timestamp: -1 });

    if (format === 'csv') {
      // Convert to CSV
      const csv = [
        'EventType,UserId,ProductId,Page,SearchQuery,Duration,Timestamp',
        ...data.map(item =>
          `${item.eventType},${item.userId || ''},${item.productId || ''},${item.page || ''},${item.searchQuery || ''},${item.duration},${item.timestamp}`
        )
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=analytics.csv');
      res.send(csv);
    } else {
      res.json({
        success: true,
        count: data.length,
        data
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
