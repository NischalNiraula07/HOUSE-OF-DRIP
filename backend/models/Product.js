const mongoose = require('mongoose');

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
      enum: ['jeans', 'jackets', 'shirts', 'accessories']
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
      min: [0, 'Stock cannot be negative']
    },
    sizes: {
      type: [String],
      default: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    },
    colors: {
      type: [String],
      default: ['Black', 'White', 'Blue']
    },
    featured: {
      type: Boolean,
      default: false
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

module.exports = mongoose.model('Product', productSchema);
