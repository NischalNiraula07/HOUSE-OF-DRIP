import express from 'express';
import adminController from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin settings routes
router.get('/settings', adminController.getSettings);
router.put('/settings', requireAdmin, adminController.updateSettings);

// Admin product routes
router.get('/products', requireAdmin, adminController.getProducts);
router.post('/products', requireAdmin, adminController.createProduct);
router.put('/products/:id', requireAdmin, adminController.updateProduct);
router.put('/products/:id/restore', requireAdmin, adminController.restoreProduct);
router.delete('/products/:id', requireAdmin, adminController.deleteProduct);

export default router;