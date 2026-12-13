import express from 'express';
import productController from '../controllers/productController.js';

const router = express.Router();

/**
 * Product Routes
 * GET /api/products - Get all products with filtering and sorting
 * GET /api/products/:id - Get single product by ID
 * GET /api/products/slug/:slug - Get single product by slug
 */

// Get all products
router.get('/', productController.getProducts);

// Get product by ID
router.get('/:id', productController.getProduct);

// Get product by slug
router.get('/slug/:slug', productController.getProductBySlug);

export default router;