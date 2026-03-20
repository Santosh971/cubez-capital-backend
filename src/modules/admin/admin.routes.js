import { Router } from 'express';
import { body } from 'express-validator';
import * as adminController from './admin.controller.js';
import { protect, restrictTo } from '../../middleware/auth.js';

const router = Router();

// Validation rules
const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

const createAdminValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'superadmin']).withMessage('Invalid role')
];

const updateProfileValidation = [
  body('name').notEmpty().withMessage('Name is required')
];

const updatePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
];

// Public routes
router.post('/login', loginValidation, adminController.login);

// Protected routes
router.get('/profile', protect, adminController.getProfile);
router.put('/profile', protect, updateProfileValidation, adminController.updateProfile);
router.put('/password', protect, updatePasswordValidation, adminController.updatePassword);

// Superadmin only routes
router.post('/', protect, restrictTo('superadmin'), createAdminValidation, adminController.createAdmin);
router.get('/', protect, restrictTo('superadmin'), adminController.getAllAdmins);
router.get('/:id', protect, restrictTo('superadmin'), adminController.getAdminById);
router.put('/:id', protect, restrictTo('superadmin'), adminController.updateAdmin);
router.delete('/:id', protect, restrictTo('superadmin'), adminController.deleteAdmin);

export default router;