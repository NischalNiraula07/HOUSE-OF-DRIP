const mongoose = require('mongoose');

const productRevisionSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
      description: 'Reference to the product this revision belongs to'
    },
    revisionNumber: {
      type: Number,
      required: true,
      description: 'Sequential revision number for this product'
    },
    snapshot: {
      type: Object,
      required: true,
      description: 'Complete product state at this revision'
    },
    changes: {
      type: Object,
      default: {},
      description: 'Object showing what changed: {field: {old: value, new: value}}'
    },
    changedFields: {
      type: [String],
      default: [],
      description: 'Array of field names that changed'
    },
    changeType: {
      type: String,
      enum: ['created', 'updated', 'published', 'unpublished', 'restored', 'deleted'],
      required: true,
      description: 'Type of change made'
    },
    changeReason: {
      type: String,
      description: 'Optional: Reason for the change (e.g., "Fixed typo in description")'
    },
    changedBy: {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      userEmail: String
    },
    ipAddress: {
      type: String,
      description: 'IP address of the request that caused this change'
    },
    metadata: {
      userAgent: String,
      requestDuration: Number
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: false }
);

// Compound index for efficient queries
productRevisionSchema.index({ productId: 1, createdAt: -1 });
productRevisionSchema.index({ productId: 1, revisionNumber: 1 });
productRevisionSchema.index({ changeType: 1 });

// Static method to create a revision
productRevisionSchema.statics.createRevision = async function(productId, product, changeType, userData, metadata = {}) {
  try {
    // Get previous revision to calculate changes
    const previousRevision = await this.findOne({ productId })
      .sort({ revisionNumber: -1 })
      .lean();

    const previousSnapshot = previousRevision ? previousRevision.snapshot : {};
    const revisionNumber = (previousRevision?.revisionNumber || 0) + 1;

    // Calculate what changed
    const changes = {};
    const changedFields = [];

    const allFields = new Set([
      ...Object.keys(previousSnapshot),
      ...Object.keys(product.toObject ? product.toObject() : product)
    ]);

    for (const field of allFields) {
      // Skip internal fields
      if (['_id', '__v', 'createdAt', 'updatedAt'].includes(field)) continue;

      const oldValue = previousSnapshot[field];
      const newValue = product[field];

      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        changes[field] = {
          old: oldValue,
          new: newValue
        };
        changedFields.push(field);
      }
    }

    // Create the revision
    const revision = await this.create({
      productId,
      revisionNumber,
      snapshot: product.toObject ? product.toObject() : product,
      changes,
      changedFields,
      changeType,
      changeReason: metadata.changeReason,
      changedBy: userData,
      ipAddress: metadata.ipAddress,
      metadata: {
        userAgent: metadata.userAgent,
        requestDuration: metadata.requestDuration
      }
    });

    return revision;
  } catch (error) {
    console.error('Error creating revision:', error);
    throw error;
  }
};

// Instance method to compare with another revision
productRevisionSchema.methods.compareWith = function(otherRevision) {
  const comparison = {};
  
  for (const field in this.snapshot) {
    if (field === '_id' || field === '__v') continue;
    
    const thisValue = this.snapshot[field];
    const otherValue = otherRevision.snapshot[field];
    
    if (JSON.stringify(thisValue) !== JSON.stringify(otherValue)) {
      comparison[field] = {
        current: thisValue,
        other: otherValue
      };
    }
  }
  
  return comparison;
};

// Instance method to get formatted change summary
productRevisionSchema.methods.getSummary = function() {
  const summary = {
    revisionNumber: this.revisionNumber,
    changeType: this.changeType,
    changeReason: this.changeReason,
    changedAt: this.createdAt,
    changedBy: this.changedBy?.userEmail || 'System',
    changedFields: this.changedFields,
    fieldCount: this.changedFields.length,
    changes: this.changes
  };
  
  return summary;
};

module.exports = mongoose.model('ProductRevision', productRevisionSchema);
