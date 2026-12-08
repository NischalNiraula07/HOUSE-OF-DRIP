const mongoose = require('mongoose');

// Variant schema for size/color combinations
const variantSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      unique: true,
      sparse: true,
      description: 'Stock Keeping Unit - unique identifier for variant'
    },
    size: {
      type: String,
      required: [true, 'Please provide variant size'],
      index: true
    },
    color: {
      type: String,
      required: [true, 'Please provide variant color'],
      index: true
    },
    stock: {
      type: Number,
      required: [true, 'Please provide variant stock'],
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    price: {
      type: Number,
      description: 'Optional: Override product price for this variant'
    },
    image: {
      type: String,
      description: 'Optional: Variant-specific image URL'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { _id: true, timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide product description']
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      min: [0, 'Price cannot be negative']
    },
    category: {
      type: String,
      required: [true, 'Please provide product category'],
      enum: ['tshirts', 'hoodies', 'jackets', 'pants', 'accessories']
    },
    image: {
      type: String,
      default: '👕'
    },
    gallery: {
      type: [String],
      default: [],
      description: 'Array of image URLs for product gallery'
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviews: {
      type: Number,
      default: 0
    },
    stock: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      default: 0,
      min: [0, 'Stock cannot be negative'],
      description: 'Total stock across all variants (calculated field)'
    },
    // Variant system
    variants: {
      type: [variantSchema],
      default: [],
      description: 'Array of size/color variants with individual stock'
    },
    // Legacy fields for backward compatibility
    sizes: {
      type: [String],
      default: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      description: 'Available sizes (for filtering, also in variants)'
    },
    colors: {
      type: [String],
      default: ['Black', 'White', 'Blue'],
      description: 'Available colors (for filtering, also in variants)'
    },
    featured: {
      type: Boolean,
      default: false
    },
    isDraft: {
      type: Boolean,
      default: false,
      index: true,
      description: 'Whether product is in draft status (unpublished)'
    },
    publishedAt: {
      type: Date,
      default: null,
      description: 'When product was published (null if still draft)'
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Middleware to exclude deleted products by default
productSchema.pre(/^find/, function() {
  if (this.options._recursed) {
    return;
  }
  this.where({ isDeleted: false });
});

// Helper method to get total stock from variants
productSchema.methods.getTotalVariantStock = function() {
  if (!this.variants || this.variants.length === 0) {
    return 0;
  }
  return this.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
};

// Helper method to check if specific variant is in stock
productSchema.methods.checkVariantStock = function(size, color) {
  const variant = this.variants.find(v => v.size === size && v.color === color && v.isActive);
  return variant ? variant.stock > 0 : false;
};

// Helper method to get variant by size and color
productSchema.methods.getVariant = function(size, color) {
  return this.variants.find(v => v.size === size && v.color === color && v.isActive);
};

// Helper method to get available sizes for a color
productSchema.methods.getAvailableSizesForColor = function(color) {
  return [...new Set(
    this.variants
      .filter(v => v.color === color && v.stock > 0 && v.isActive)
      .map(v => v.size)
  )];
};

// Helper method to get available colors for a size
productSchema.methods.getAvailableColorsForSize = function(size) {
  return [...new Set(
    this.variants
      .filter(v => v.size === size && v.stock > 0 && v.isActive)
      .map(v => v.color)
  )];
};

// Helper method to publish a draft product
productSchema.methods.publish = async function() {
  this.isDraft = false;
  this.publishedAt = new Date();
  return this.save();
};

// Helper method to unpublish a product (revert to draft)
productSchema.methods.unpublish = async function() {
  this.isDraft = true;
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);
