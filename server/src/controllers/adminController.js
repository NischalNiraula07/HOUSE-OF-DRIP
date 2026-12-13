import mongoose from 'mongoose';
import Product from '../models/Product.js';
import SiteSettings from '../models/SiteSettings.js';
import placeholderProducts from '../data/placeholderProducts.js';

/**
 * Admin Controller
 * Handles admin CRUD operations for products and site settings
 * All endpoints are public for now - in production add authentication
 */
const adminController = {
  // ========================================
  // PRODUCT ADMIN
  // ========================================

  /**
   * GET /api/admin/products
   * Get all products for admin panel
   */
  getProducts: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) return res.json(placeholderProducts);
      const products = await Product.find().sort({ createdAt: -1 });
      res.json(products);
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/admin/products
   * Create new product
   */
  createProduct: async (req, res, next) => {
    try {
      if (!req.body.name || !req.body.price || !req.body.category) return res.status(400).json({ message: 'Name, price and category are required' });
      if (mongoose.connection.readyState !== 1) {
        const product = {
          _id: `hod-${Date.now()}`,
          slug: req.body.slug || req.body.name?.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'product',
          size: req.body.size || '30',
          color: req.body.color || 'Indigo',
          sku: req.body.sku || `HOD-${Date.now()}`,
          ...req.body,
        };
        placeholderProducts.unshift(product);
        return res.status(201).json(product);
      }
      const product = new Product(req.body);
      await product.save();
      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/admin/products/:id
   * Update product
   */
  updateProduct: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        const index = placeholderProducts.findIndex((item) => item._id === req.params.id);
        if (index === -1) return res.status(404).json({ message: 'Product not found' });
        placeholderProducts[index] = { ...placeholderProducts[index], ...req.body, updatedAt: new Date() };
        return res.json(placeholderProducts[index]);
      }
      if (!req.body.name || !req.body.price || !req.body.category) return res.status(400).json({ message: 'Name, price and category are required' });
      const product = await Product.findByIdAndUpdate(req.params.id, { $set: req.body, updatedAt: Date.now() }, { new: true, runValidators: true });
      if (!product) return res.status(404).json({ message: 'Product not found' });
      res.json(product);
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/admin/products/:id
   * Delete product
   */
  deleteProduct: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        const index = placeholderProducts.findIndex((item) => item._id === req.params.id);
        if (index === -1) return res.status(404).json({ message: 'Product not found' });
        placeholderProducts[index] = { ...placeholderProducts[index], archived: true };
        return res.json(placeholderProducts[index]);
      }
      const product = await Product.findByIdAndUpdate(req.params.id, { $set: { archived: true, updatedAt: Date.now() } }, { new: true });
      if (!product) return res.status(404).json({ message: 'Product not found' });
      res.json(product);
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/admin/products/:id/restore
   * Restore archived product
   */
  restoreProduct: async (req, res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        const index = placeholderProducts.findIndex((item) => item._id === req.params.id);
        if (index === -1) return res.status(404).json({ message: 'Product not found' });
        placeholderProducts[index] = { ...placeholderProducts[index], archived: false };
        return res.json(placeholderProducts[index]);
      }
      const product = await Product.findByIdAndUpdate(req.params.id, { $set: { archived: false, updatedAt: Date.now() } }, { new: true });
      if (!product) return res.status(404).json({ message: 'Product not found' });
      res.json(product);
    } catch (error) {
      next(error);
    }
  },

  // ========================================
  // SITE SETTINGS ADMIN
  // ========================================

  /**
   * GET /api/admin/settings
   * Get all site settings
   */
  getSettings: async (req, res, next) => {
    try {
      let settings = await SiteSettings.findOne();
      if (!settings) {
        // Create default settings if none exist
        settings = new SiteSettings({});
        await settings.save();
      }
      res.json(settings);
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/admin/settings
   * Update site settings
   */
  updateSettings: async (req, res, next) => {
    try {
      let settings = await SiteSettings.findOne();
      if (!settings) {
        settings = new SiteSettings({});
      }
      Object.assign(settings, req.body);
      await settings.save();
      res.json(settings);
    } catch (error) {
      next(error);
    }
  },
};

export default adminController;