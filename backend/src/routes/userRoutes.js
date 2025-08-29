import express from 'express';
import userController from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { 
  validateRegistration, 
  validateLogin, 
  validatePasswordChange, 
  validateBet,
  validatePagination,
  validateObjectId 
} from '../utils/validators.js';

const router = express.Router();

// Public routes
router.post('/register', validateRegistration, userController.register);
router.post('/login', validateLogin, userController.login);

// Protected routes
router.use(authenticate);

// Profile management
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put('/change-password', validatePasswordChange, userController.changePassword);

// Game functionality
router.get('/games', userController.getAvailableGames);
router.post('/games/start', validateBet, userController.startGame);
router.put('/games/:gameId/end', validateObjectId, userController.endGame);
router.get('/games/history', validatePagination, userController.getGameHistory);

// Wallet functionality
router.get('/wallet', userController.getWallet);
router.post('/wallet/add-funds', userController.addFunds);
router.post('/wallet/withdraw', userController.withdrawFunds);

export default router;