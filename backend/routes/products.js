const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { sendSuccess, sendError, sendValidationError, sendPaginatedSuccess } = require('../utils/responseHandler');
const { validateProductInput } = require('../utils/validators');

// Get all products with advanced filtering and sorting
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      minPrice, 
      maxPrice, 
      sortBy, 
      search, 
      page = 1, 
      limit = 10,
      featured,
      inStock,
      minRating
    } = req.query;
    
    let query = {};

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Filter by featured
    if (featured === 'true') {
      query.featured = true;
    }

    // Filter in stock only
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Filter by minimum rating
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Define sort options
    let sortOptions = {};
    switch (sortBy) {
      case 'price-low':
        sortOptions = { price: 1 };
        break;
      case 'price-high':
        sortOptions = { price: -1 };
        break;
      case 'rating':
        sortOptions = { rating: -1, reviews: -1 };
        break;
      case 'popular':
        sortOptions = { reviews: -1, rating: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    sendPaginatedSuccess(res, products, {
      total: totalProducts,
      page: pageNum,
      pages: Math.ceil(totalProducts / limitNum),
      limit: limitNum
    }, 'Products retrieved successfully');
  } catch (error) {
    console.error('Products fetch error:', error);
    sendError(res, 'Failed to retrieve products. Please try again.', 500, error);
  }
});

// Get all draft products (admin only) - BEFORE /:id route to prevent conflicts
router.get('/drafts', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    let query = { isDraft: true, isDeleted: false };

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const totalDrafts = await Product.countDocuments(query);
    const drafts = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    sendPaginatedSuccess(res, drafts, {
      total: totalDrafts,
      page: pageNum,
      pages: Math.ceil(totalDrafts / limitNum),
      limit: limitNum
    }, 'Draft products retrieved successfully');
  } catch (error) {
    console.error('Draft products fetch error:', error);
    sendError(res, 'Failed to fetch draft products.', 500, error);
  }
});

// Save as draft (same endpoint as create but with isDraft flag) - BEFORE /:id route
router.post('/save-draft', async (req, res) => {
  try {
    // Validation is optional for drafts (allow incomplete data)
    const { name, price, category } = req.body;
    
    if (!name || !price || !category) {
      return sendError(res, 'Product name, price, and category are required.', 400);
    }

    const product = new Product({
      ...req.body,
      isDraft: true
    });

    await product.save();
    sendSuccess(res, product, 'Product saved as draft!');
  } catch (error) {
    console.error('Save draft error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    sendError(res, 'Failed to save product as draft.', 500, error);
  }
});

// Mount variants sub-router BEFORE the '/:id' route to prevent route conflicts
const variantsRouter = require('./variants');
router.use('/:productId/variants', variantsRouter);

// Get single product by ID
router.get('/:id', async (req, res) => {
  try {
    // Validate MongoDB ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return sendError(res, 'Product not found. It may have been deleted.', 404);
    }

    sendSuccess(res, product, 'Product retrieved successfully');
  } catch (error) {
    console.error('Product fetch error:', error);
    sendError(res, 'Failed to retrieve product.', 500, error);
  }
});

// Create new product (admin only)
router.post('/', async (req, res) => {
  try {
    // Validate input
    const validation = validateProductInput(req.body);
    if (!validation.isValid) {
      return sendValidationError(res, validation.errors, validation.fieldErrors);
    }

    const product = await Product.create(req.body);
    
    sendSuccess(res, product, 'Product created successfully!', 201);
  } catch (error) {
    console.error('Product creation error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    sendError(res, 'Failed to create product.', 400, error);
  }
});

// Update product (admin only)
router.put('/:id', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    // Validate input
    const validation = validateProductInput(req.body);
    if (!validation.isValid) {
      return sendValidationError(res, validation.errors, validation.fieldErrors);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    sendSuccess(res, product, 'Product updated successfully!');
  } catch (error) {
    console.error('Product update error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    sendError(res, 'Failed to update product.', 400, error);
  }
});

// Delete product (admin only) - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    // Soft delete - mark as deleted instead of removing from database
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        isDeleted: true,
        deletedAt: new Date()
      },
      { new: true }
    );

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    sendSuccess(res, { id: product._id, name: product.name, deletedAt: product.deletedAt }, 'Product deleted successfully!');
  } catch (error) {
    console.error('Product deletion error:', error);
    sendError(res, 'Failed to delete product.', 500, error);
  }
});

// Restore product (admin only)
router.patch('/:id/restore', async (req, res) => {
  try {
    // Validate ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    // Restore deleted product
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        isDeleted: false,
        deletedAt: null
      },
      { new: true }
    );

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    sendSuccess(res, product, 'Product restored successfully!');
  } catch (error) {
    console.error('Product restore error:', error);
    sendError(res, 'Failed to restore product.', 500, error);
  }
});

// Publish a draft product
router.post('/:id/publish', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    if (!product.isDraft) {
      return sendError(res, 'Product is already published.', 400);
    }

    await product.publish();

    sendSuccess(res, product, 'Product published successfully!');
  } catch (error) {
    console.error('Product publish error:', error);
    sendError(res, 'Failed to publish product.', 500, error);
  }
});

// Unpublish a product (revert to draft)
router.post('/:id/unpublish', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    if (product.isDraft) {
      return sendError(res, 'Product is already a draft.', 400);
    }

    await product.unpublish();

    sendSuccess(res, product, 'Product reverted to draft!');
  } catch (error) {
    console.error('Product unpublish error:', error);
    sendError(res, 'Failed to unpublish product.', 500, error);
  }
});

module.exports = router;
