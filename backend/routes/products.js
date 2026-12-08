const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Product = require('../models/Product');
const ProductRevision = require('../models/ProductRevision');
const { sendSuccess, sendError, sendValidationError, sendPaginatedSuccess } = require('../utils/responseHandler');
const { validateProductInput } = require('../utils/validators');

// Default products for offline mode
const defaultProducts = [
  { _id: '1', name: 'Classic White Tee', price: 49.99, category: 'tshirts', rating: 4.8, image: '👕', description: 'Premium cotton white tee', stock: 100, isFeatured: true },
  { _id: '2', name: 'Black Hoodie', price: 89.99, category: 'hoodies', rating: 4.9, image: '🧥', description: 'Heavyweight fleece hoodie', stock: 50, isFeatured: true },
  { _id: '3', name: 'Denim Jacket', price: 149.99, category: 'jackets', rating: 4.7, image: '🧥', description: 'Vintage washed denim jacket', stock: 30, isFeatured: true },
  { _id: '4', name: 'Cargo Pants', price: 69.99, category: 'pants', rating: 4.6, image: '👖', description: 'Olive utility cargo pants', stock: 75, isFeatured: false }
];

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

    // Check if in offline mode (DB connection issue)
    const dbReady = mongoose.connection.readyState === 1;
    if (!dbReady) {
      let offlineProducts = [...defaultProducts];

      // Apply filters to offline products
      if (category && category !== 'all') {
        offlineProducts = offlineProducts.filter(p => p.category === category);
      }
      if (minPrice || maxPrice) {
        offlineProducts = offlineProducts.filter(p => {
          const price = typeof p.price === 'string' ? parseFloat(p.price) : p.price;
          return (!minPrice || price >= parseFloat(minPrice)) &&
                 (!maxPrice || price <= parseFloat(maxPrice));
        });
      }

      // Sort offline products
      offlineProducts.sort((a, b) => {
        switch (sortBy) {
          case 'price-low':
            return (a.price || 0) - (b.price || 0);
          case 'price-high':
            return (b.price || 0) - (a.price || 0);
          case 'rating':
            return (b.rating || 0) - (a.rating || 0);
          case 'popular':
            return (b.reviews || 0) - (a.reviews || 0);
          case 'newest':
            return 0;
          default:
            return 0;
        }
      });

      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
      const skip = (pageNum - 1) * limitNum;
      const paginatedProducts = offlineProducts.slice(skip, skip + limitNum);

      return sendSuccess(res, paginatedProducts, 'Products retrieved (offline mode)', 200, {
        total: offlineProducts.length,
        page: pageNum,
        pages: Math.ceil(offlineProducts.length / limitNum),
        limit: limitNum,
        offline: true
      });
    }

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
    }, 'Products retrieved successfully', 200);
  } catch (error) {
    console.error('Products fetch error:', error);
    // Return default products on error using paginated format for consistency
    return sendPaginatedSuccess(res, defaultProducts, {
      total: defaultProducts.length,
      page: 1,
      pages: 1,
      limit: defaultProducts.length,
      offline: true,
      error: error.message
    }, 'Products retrieved (fallback data)', 200);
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
    return sendSuccess(res, product, 'Product saved as draft!', 200);
  } catch (error) {
    console.error('Save draft error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return sendValidationError(res, errors);
    }
    return sendError(res, 'Failed to save product as draft.', 500, error);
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

    return sendSuccess(res, product, 'Product retrieved successfully', 200);
  } catch (error) {
    console.error('Product fetch error:', error);
    return sendError(res, 'Failed to retrieve product.', 500, error);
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
    
    // Create initial revision for the product
    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    await ProductRevision.createRevision(
      product._id,
      product,
      'created',
      userData,
      metadata
    );
    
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

    const oldProduct = await Product.findById(req.params.id);
    if (!oldProduct) {
      return sendError(res, 'Product not found.', 404);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Create revision for tracking changes
    if (product) {
      const userData = {
        userId: req.user?.id,
        userName: req.user?.name,
        userEmail: req.user?.email
      };
      
      const metadata = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      };

      await ProductRevision.createRevision(
        product._id,
        product,
        'updated',
        userData,
        metadata
      );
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

    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    // Soft delete - mark as deleted instead of removing from database
    product.isDeleted = true;
    product.deletedAt = new Date();
    await product.save();

    // Create deletion revision
    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    await ProductRevision.createRevision(
      product._id,
      product,
      'deleted',
      userData,
      metadata
    );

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

    // Create revision for publish
    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    await ProductRevision.createRevision(
      product._id,
      product,
      'published',
      userData,
      metadata
    );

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

    // Create revision for unpublish
    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    await ProductRevision.createRevision(
      product._id,
      product,
      'unpublished',
      userData,
      metadata
    );

    sendSuccess(res, product, 'Product reverted to draft!');
  } catch (error) {
    console.error('Product unpublish error:', error);
    sendError(res, 'Failed to unpublish product.', 500, error);
  }
});

// ===== REVISION HISTORY ENDPOINTS =====

// Get revision history for a product
router.get('/:id/revisions', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const revisions = await ProductRevision.find({ productId: req.params.id })
      .sort({ revisionNumber: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ProductRevision.countDocuments({ productId: req.params.id });

    return sendPaginatedSuccess(res, revisions, {
      total: total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit)
    }, 'Product revision history retrieved!', 200);
  } catch (error) {
    console.error('Get revisions error:', error);
    sendError(res, 'Failed to retrieve revision history.', 500, error);
  }
});

// Get single revision details
router.get('/:id/revisions/:revisionNumber', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const revision = await ProductRevision.findOne({
      productId: req.params.id,
      revisionNumber: parseInt(req.params.revisionNumber)
    });

    if (!revision) {
      return sendError(res, 'Revision not found.', 404);
    }

    const summary = revision.getSummary();
    sendSuccess(res, { ...revision.toObject(), summary }, 'Revision details retrieved!');
  } catch (error) {
    console.error('Get revision error:', error);
    sendError(res, 'Failed to retrieve revision.', 500, error);
  }
});

// Compare two revisions
router.get('/:id/revisions/:revisionNumber/compare/:compareNumber', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const revision = await ProductRevision.findOne({
      productId: req.params.id,
      revisionNumber: parseInt(req.params.revisionNumber)
    });

    const compareRevision = await ProductRevision.findOne({
      productId: req.params.id,
      revisionNumber: parseInt(req.params.compareNumber)
    });

    if (!revision || !compareRevision) {
      return sendError(res, 'One or both revisions not found.', 404);
    }

    const comparison = revision.compareWith(compareRevision);

    sendSuccess(res, {
      revisionNumber: revision.revisionNumber,
      compareNumber: compareRevision.revisionNumber,
      comparison,
      differenceCount: Object.keys(comparison).length
    }, 'Revisions compared successfully!');
  } catch (error) {
    console.error('Compare revisions error:', error);
    sendError(res, 'Failed to compare revisions.', 500, error);
  }
});

// Restore product to a specific revision
router.post('/:id/revisions/:revisionNumber/restore', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    const targetRevision = await ProductRevision.findOne({
      productId: req.params.id,
      revisionNumber: parseInt(req.params.revisionNumber)
    });

    if (!targetRevision) {
      return sendError(res, 'Revision not found.', 404);
    }

    // Get the snapshot from the target revision
    const snapshot = targetRevision.snapshot;

    // Update product with snapshot data (exclude internal fields)
    const { _id, __v, createdAt, ...restorableFields } = snapshot;
    Object.assign(product, restorableFields);
    await product.save();

    // Create restoration revision
    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      restoredFromRevision: targetRevision.revisionNumber,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    await ProductRevision.createRevision(
      product._id,
      product,
      'restored',
      userData,
      metadata
    );

    sendSuccess(res, product, `Product restored to revision ${targetRevision.revisionNumber}!`);
  } catch (error) {
    console.error('Restore revision error:', error);
    sendError(res, 'Failed to restore revision.', 500, error);
  }
});

// Get revision timeline (summary of all changes)
router.get('/:id/revision-timeline', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const revisions = await ProductRevision.find({ productId: req.params.id })
      .sort({ revisionNumber: 1 })
      .lean();

    const timeline = revisions.map(rev => ({
      revisionNumber: rev.revisionNumber,
      changeType: rev.changeType,
      changeReason: rev.changeReason,
      changedAt: rev.createdAt,
      changedBy: rev.changedBy?.userEmail || 'System',
      changedFields: rev.changedFields,
      fieldCount: rev.changedFields.length
    }));

    sendSuccess(res, timeline, 'Revision timeline retrieved!');
  } catch (error) {
    console.error('Get timeline error:', error);
    sendError(res, 'Failed to retrieve revision timeline.', 500, error);
  }
});

// Create initial revision for a product (used on creation)
router.post('/:id/create-initial-revision', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return sendError(res, 'Invalid product ID format.', 400);
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    const userData = {
      userId: req.user?.id,
      userName: req.user?.name,
      userEmail: req.user?.email
    };
    
    const metadata = {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    const revision = await ProductRevision.createRevision(
      product._id,
      product,
      'created',
      userData,
      metadata
    );

    sendSuccess(res, revision, 'Initial revision created!');
  } catch (error) {
    console.error('Create initial revision error:', error);
    sendError(res, 'Failed to create initial revision.', 500, error);
  }
});

module.exports = router;
