import { Router } from 'express';
import { body } from 'express-validator';
import * as faqController from './faq.controller.js';
import { protect } from '../../middleware/auth.js';

const router = Router();

// Validation rules
const createFAQValidation = [
  body('question').notEmpty().withMessage('Question is required'),
  body('answer').notEmpty().withMessage('Answer is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('order').optional().isNumeric().withMessage('Order must be a number')
];

const updateFAQValidation = [
  body('question').optional().notEmpty().withMessage('Question cannot be empty'),
  body('answer').optional().notEmpty().withMessage('Answer cannot be empty'),
  body('category').optional().notEmpty().withMessage('Category cannot be empty'),
  body('order').optional().isNumeric().withMessage('Order must be a number')
];

const updateOrderValidation = [
  body('order').isNumeric().withMessage('Order must be a number')
];

// Public routes
router.get('/public', faqController.getPublicFAQs);
router.get('/categories', faqController.getFAQCategories);

// Protected routes (Admin only)
router.post('/', protect, createFAQValidation, faqController.createFAQ);
router.get('/', protect, faqController.getAllFAQs);
router.get('/:id', protect, faqController.getFAQById);
router.put('/:id', protect, updateFAQValidation, faqController.updateFAQ);
router.delete('/:id', protect, faqController.deleteFAQ);
router.patch('/:id/toggle', protect, faqController.toggleFAQStatus);
router.patch('/:id/order', protect, updateOrderValidation, faqController.updateFAQOrder);

export default router;