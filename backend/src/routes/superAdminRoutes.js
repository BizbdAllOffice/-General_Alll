import express from 'express';
import superAdminController from '../controllers/superAdminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validateClient, validateProduct, validatePagination, validateObjectId } from '../utils/validators.js';

const router = express.Router();

// Apply authentication and authorization middleware
router.use(authenticate);
router.use(authorize('super_admin'));

// Dashboard
router.get('/dashboard', superAdminController.getDashboard);

// Client management
router.get('/clients', validatePagination, superAdminController.getClients);
router.post('/clients', validateClient, superAdminController.createClient);
router.put('/clients/:id', validateObjectId, validateClient, superAdminController.updateClient);
router.delete('/clients/:id', validateObjectId, superAdminController.deleteClient);

// Product management
router.get('/products', validatePagination, superAdminController.getProducts);
router.post('/products', validateProduct, superAdminController.createProduct);
router.put('/products/:id', validateObjectId, validateProduct, superAdminController.updateProduct);
router.delete('/products/:id', validateObjectId, superAdminController.deleteProduct);

// User management
router.get('/users', validatePagination, superAdminController.getUsers);
router.put('/users/:id/status', validateObjectId, superAdminController.updateUserStatus);

// Analytics
router.get('/analytics', superAdminController.getAnalytics);

export default router;