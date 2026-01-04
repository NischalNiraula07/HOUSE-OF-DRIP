const mongoose = require('mongoose');

// Variant schema for A/B test variants
const variantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Variant name required'],
      trim: true
    },
    description: String,
    trafficAllocation: {
      type: Number,
      required: true,
      min: [0, 'Traffic allocation cannot be negative'],
      max: [100, 'Traffic allocation cannot exceed 100']
    }
  },
  { _id: true }
);

// Main experiment schema
const experimentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide experiment name'],
      trim: true,
      index: true
    },
    description: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['draft', 'running', 'paused', 'completed'],
      default: 'draft'
    },
    testType: {
      type: String,
      enum: ['product', 'price', 'description', 'image', 'layout', 'feature'],
      required: true
    },
    targetAudience: {
      type: String,
      enum: ['all', 'new_users', 'returning_users', 'segment'],
      default: 'all'
    },
    segmentId: {
      type: mongoose.Schema.Types.ObjectId,
      description: 'User segment if targetAudience is "segment"'
    },
    variants: {
      type: [variantSchema],
      required: [true, 'At least 2 variants are required'],
      validate: {
        validator: function(v) {
          return v.length >= 2;
        },
        message: 'Experiment must have at least 2 variants'
      }
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function(v) {
          return v > this.startDate;
        },
        message: 'End date must be after start date'
      }
    },
    primaryMetric: {
      type: String,
      enum: ['conversion_rate', 'click_through_rate', 'revenue', 'engagement', 'cart_value'],
      required: true
    },
    secondaryMetrics: [
      {
        type: String,
        enum: ['conversion_rate', 'click_through_rate', 'revenue', 'engagement', 'cart_value']
      }
    ],
    minimumSampleSize: {
      type: Number,
      default: 100,
      min: [10, 'Minimum sample size should be at least 10']
    },
    confidenceLevel: {
      type: Number,
      default: 0.95,
      min: [0.8, 'Confidence level must be at least 0.8'],
      max: [0.99, 'Confidence level cannot exceed 0.99']
    },
    statisticalPowerTarget: {
      type: Number,
      default: 0.8,
      min: [0.6, 'Statistical power must be at least 0.6'],
      max: [0.99, 'Statistical power cannot exceed 0.99']
    },
    hypothesis: {
      type: String,
      description: 'Expected outcome or hypothesis for this experiment'
    },
    tags: [String],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    results: {
      totalParticipants: {
        type: Number,
        default: 0
      },
      variants: [
        {
          variantId: mongoose.Schema.Types.ObjectId,
          variantName: String,
          participants: {
            type: Number,
            default: 0
          },
          conversions: {
            type: Number,
            default: 0
          },
          conversionRate: Number,
          averageValue: Number,
          revenue: {
            type: Number,
            default: 0
          },
          bounceRate: Number,
          avgSessionDuration: Number,
          engagementScore: Number
        }
      ],
      winner: {
        variantId: mongoose.Schema.Types.ObjectId,
        confidence: Number,
        pValue: Number
      },
      statisticalSignificance: Boolean,
      analysisDate: Date
    },
    notes: String,
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    indexes: [
      { status: 1, startDate: -1 },
      { testType: 1, createdBy: 1 },
      { 'results.statisticalSignificance': 1 }
    ]
  }
);

// Index for querying active experiments
experimentSchema.index({ isActive: 1, status: 1 });

module.exports = mongoose.model('Experiment', experimentSchema);
