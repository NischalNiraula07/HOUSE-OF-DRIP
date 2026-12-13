import mongoose from 'mongoose';
import Product from '../models/Product.js';
import placeholderProducts from '../data/placeholderProducts.js';

const allowedSortFields = new Set(['name', 'price', 'createdAt']);

const getFallbackProducts = ({ category, color, size, inStock, search, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 12 }) => {
  let items = [...placeholderProducts].filter((item) => !item.archived);
  if (category) items = items.filter((item) => item.category === category);
  if (color) items = items.filter((item) => item.color === color);
  if (size) items = items.filter((item) => String(item.size) === String(size));
  if (inStock !== undefined) items = items.filter((item) => item.inStock === (inStock === 'true'));
  if (search) {
    const needle = search.toLowerCase();
    items = items.filter((item) => `${item.name} ${item.description} ${item.color}`.toLowerCase().includes(needle));
  }

  const field = allowedSortFields.has(sortBy) ? sortBy : 'name';
  const direction = sortOrder === 'desc' ? -1 : 1;
  items.sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * direction;
    return String(av || '').localeCompare(String(bv || '')) * direction;
  });

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;
  return {
    products: items.slice(skip, skip + safeLimit),
    pagination: { total: items.length, page: safePage, pages: Math.ceil(items.length / safeLimit), limit: safeLimit },
  };
};

/**
 * Product Controller
 * Handles product-related API endpoints
 */
const productController = {
  /**
   * GET /api/products
   * Get all products with optional filtering and sorting
   */
  getProducts: async (req, res, next) => {
    try {
      const {
        category, color, size, inStock, search,
        sortBy = 'name', sortOrder = 'asc', page = 1, limit = 12,
      } = req.query;

      if (sortBy && !allowedSortFields.has(sortBy)) {
        return res.status(400).json({ message: 'Invalid sort field' });
      }
      if (sortOrder && !['asc', 'desc'].includes(sortOrder)) {
        return res.status(400).json({ message: 'Invalid sort order' });
      }

      if (mongoose.connection.readyState !== 1) {
        return res.json(getFallbackProducts({ category, color, size, inStock, search, sortBy, sortOrder, page, limit }));
      }

      // Build filter
      const filter = { archived: { $ne: true } };
      if (category) filter.category = category;
      if (color) filter.color = color;
      if (size) filter.size = size;
      if (inStock !== undefined) filter.inStock = inStock === 'true';
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { name: { $regex: escaped, $options: 'i' } },
          { description: { $regex: escaped, $options: 'i' } },
          { color: { $regex: escaped, $options: 'i' } },
        ];
      }

      const safePage = Math.max(1, Number(page) || 1);
      const safeLimit = Math.min(100, Math.max(1, Number(limit) || 12));
      const skip = (safePage - 1) * safeLimit;
      const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
      const [products, total] = await Promise.all([
        Product.find(filter).sort(sort).skip(skip).limit(safeLimit),
        Product.countDocuments(filter),
      ]);

      res.json({
        products,
        pagination: { total, page: safePage, pages: Math.ceil(total / safeLimit), limit: safeLimit },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/products/:id
   * Get single product by ID
   */
  getProduct: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        const product = placeholderProducts.find((item) => item._id === req.params.id && !item.archived);
        return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
      }
      const product = await Product.findOne({ _id: req.params.id, archived: { $ne: true } });
      return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/products/slug/:slug
   * Get single product by slug
   */
  getProductBySlug: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        const product = placeholderProducts.find((item) => item.slug === req.params.slug && !item.archived);
        return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
      }
      const product = await Product.findOne({ slug: req.params.slug, archived: { $ne: true } });
      return product ? res.json(product) : res.status(404).json({ message: 'Product not found' });
    } catch (error) {
      next(error);
    }
  },
};

export default productController;