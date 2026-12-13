import mongoose from 'mongoose';

/**
 * House of Drip product catalog
 */
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
  },
  price: {
    type: Number,
    required: true,
  },
  salePrice: {
    type: Number,
    default: null,
  },
  images: [{
    url: String,
    alt: String,
  }],
  video: {
    url: { type: String, default: null },
    poster: { type: String, default: null },
    type: { type: String, enum: ['mp4', 'webm', 'mov'], default: null },
  },
  category: {
    type: String,
    enum: ['pants', 'jackets', 'accessories'],
    required: true,
  },
  origin: {
    type: String,
    default: 'NEPAL',
  },
  material: {
    type: String,
    default: '100% COTTON selvedge denim',
  },
  color: {
    type: String,
    required: true,
    default: 'Indigo',
  },
  size: {
    type: String,
    enum: ['28', '30', '32', '34', '36', '38', '40'],
    required: true,
  },
  inStock: {
    type: Boolean,
    default: true,
  },
  sku: {
    type: String,
    unique: true,
  },
  weight: { type: String, default: '16 oz' },
  stockCount: { type: Number, default: 0, min: 0 },
  sizes: [{ type: String }],
  shrinkage: { type: String, default: 'Expect approximately 1–2 inches of shrinkage after washing' },
  fit: { type: String, default: 'Regular' },
  featured: { type: Boolean, default: false },
  archived: { type: Boolean, default: false },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update updatedAt timestamp
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Add indexes for efficient queries
productSchema.index({ category: 1 });
productSchema.index({ inStock: 1 });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;