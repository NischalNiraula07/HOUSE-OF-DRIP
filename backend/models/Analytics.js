const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  // Event tracking
  eventType: {
    type: String,
    enum: ['product_view', 'product_purchase', 'user_signup', 'user_login', 'cart_add', 'cart_remove', 'wishlist_add', 'search', 'page_view'],
    required: true
  },
  
  // User reference
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Product reference
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  
  // Order reference
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  
  // Page/path information
  page: String,
  
  // Search query (for search events)
  searchQuery: String,
  
  // Device information
  userAgent: String,
  ip: String,
  
  // Timing data
  duration: Number, // milliseconds
  
  // Custom metadata
  metadata: mongoose.Schema.Types.Mixed,
  
  // Timestamp
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // TTL index - auto-delete after 90 days
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 7776000 // 90 days in seconds
  }
}, {
  timestamps: false,
  collection: 'analytics'
});

// Compound indexes for common queries
analyticsSchema.index({ eventType: 1, timestamp: -1 });
analyticsSchema.index({ userId: 1, timestamp: -1 });
analyticsSchema.index({ productId: 1, timestamp: -1 });
analyticsSchema.index({ page: 1, timestamp: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
