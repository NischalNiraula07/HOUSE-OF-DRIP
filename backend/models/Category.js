const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Category name must be at least 2 characters'],
      maxlength: [50, 'Category name must not exceed 50 characters']
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      sparse: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must not exceed 500 characters']
    },
    image: {
      type: String,
      default: null
    },
    icon: {
      type: String,
      default: '📦',
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    order: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Generate slug from name before saving
categorySchema.pre('save', async function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
});

// Get total product count for this category
categorySchema.methods.getProductCount = async function() {
  try {
    const Product = require('./Product');
    return await Product.countDocuments({ category: this.slug });
  } catch (err) {
    return 0;
  }
};

// Get active categories
categorySchema.statics.getActiveCategories = async function() {
  try {
    const categories = await this.find({ isActive: true }).sort({ order: 1 });
    return categories;
  } catch (err) {
    return [];
  }
};

module.exports = mongoose.model('Category', categorySchema);
