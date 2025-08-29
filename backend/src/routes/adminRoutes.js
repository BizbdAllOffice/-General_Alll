import express from 'express';
import adminController from '../controllers/adminController.js';
import { authenticate, authorize, checkClientAccess } from '../middleware/authMiddleware.js';
import { validatePagination, validateObjectId } from '../utils/validators.js';

const router = express.Router();

// Apply authentication and authorization middleware
router.use(authenticate);
router.use(authorize('admin'));
router.use(checkClientAccess);

// Dashboard
router.get('/dashboard', adminController.getDashboard);

// User management
router.get('/users', validatePagination, adminController.getUsers);
router.put('/users/:id/status', validateObjectId, adminController.updateUserStatus);

// Branding and settings
router.put('/branding', adminController.updateBranding);
router.put('/settings', adminController.updateSettings);

// Product management
router.get('/products', adminController.getAvailableProducts);
router.put('/products/:productId/access', adminController.updateProductAccess);

// Reports
router.get('/reports', adminController.getReports);

export default router;