import { body, param, query } from 'express-validator';

export const validateRegistration = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('role')
    .optional()
    .isIn(['user', 'admin', 'super_admin'])
    .withMessage('Invalid role')
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

export const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
];

export const validateClient = [
  body('name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Client name must be between 2 and 100 characters'),
  
  body('domain')
    .isURL({ require_protocol: false })
    .withMessage('Please provide a valid domain'),
  
  body('settings.minBetAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum bet amount must be a positive number'),
  
  body('settings.maxBetAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum bet amount must be a positive number')
];

export const validateProduct = [
  body('name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Product name must be between 2 and 100 characters'),
  
  body('description')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  
  body('category')
    .isIn(['sports', 'casino', 'lottery', 'virtual'])
    .withMessage('Invalid category'),
  
  body('gameProvider')
    .notEmpty()
    .withMessage('Game provider is required'),
  
  body('gameId')
    .notEmpty()
    .withMessage('Game ID is required')
];

export const validateBet = [
  body('productId')
    .isMongoId()
    .withMessage('Invalid product ID'),
  
  body('betAmount')
    .isFloat({ min: 0.01 })
    .withMessage('Bet amount must be greater than 0')
];

export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

export const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];