const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    email: {
      type: String,
      index: true,
      description: 'Email snapshot at time of activity'
    },
    action: {
      type: String,
      enum: [
        'login', 'logout', 'create', 'update', 'delete', 'publish', 'unpublish',
        'restore', 'import', 'export', 'role_change', 'permission_grant', 'permission_revoke',
        'permission_denied'
      ],
      required: true,
      index: true
    },
    resourceType: {
      type: String,
      enum: ['product', 'category', 'order', 'user', 'role', 'content', 'system'],
      description: 'Type of resource affected'
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      description: 'ID of affected resource'
    },
    resourceName: {
      type: String,
      description: 'Name/title of affected resource'
    },
    changes: {
      type: Object,
      description: 'What changed (for updates)'
    },
    ipAddress: {
      type: String,
      index: true
    },
    userAgent: String,
    status: {
      type: String,
      enum: ['success', 'failed'],
      default: 'success'
    },
    errorMessage: String,
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
      expires: 2592000 // Auto-delete after 30 days for storage efficiency
    }
  },
  { timestamps: false }
);

// Compound index for efficient activity queries
userActivitySchema.index({ userId: 1, timestamp: -1 });
userActivitySchema.index({ action: 1, timestamp: -1 });
userActivitySchema.index({ resourceType: 1, resourceId: 1, timestamp: -1 });

// Static method to log activity
userActivitySchema.statics.logActivity = async function(activityData) {
  try {
    await this.create({
      ...activityData,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw - activity logging shouldn't break the main operation
  }
};

// Instance method to get formatted summary
userActivitySchema.methods.getSummary = function() {
  return {
    action: this.action,
    resourceType: this.resourceType,
    resourceName: this.resourceName,
    timestamp: this.timestamp,
    status: this.status
  };
};

module.exports = mongoose.model('UserActivity', userActivitySchema);
