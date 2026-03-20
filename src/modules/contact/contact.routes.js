import { Router } from 'express';
import { body } from 'express-validator';
import * as contactController from './contact.controller.js';
import { protect } from '../../middleware/auth.js';

const router = Router();

// Validation rules
const createContactValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim(),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('message').notEmpty().withMessage('Message is required')
];

const updateContactValidation = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim(),
  body('subject').optional().notEmpty().withMessage('Subject cannot be empty'),
  body('message').optional().notEmpty().withMessage('Message cannot be empty')
];

const replyValidation = [
  body('replyMessage').notEmpty().withMessage('Reply message is required')
];

// Public routes
router.post('/', createContactValidation, contactController.createContactMessage);

// Protected routes (Admin only)
router.get('/', protect, contactController.getAllContactMessages);
router.get('/stats', protect, contactController.getContactStats);
router.get('/:id', protect, contactController.getContactMessageById);
router.put('/:id', protect, updateContactValidation, contactController.updateContactMessage);
router.delete('/:id', protect, contactController.deleteContactMessage);
router.post('/:id/reply', protect, replyValidation, contactController.replyToMessage);
router.patch('/:id/read', protect, contactController.markAsRead);
router.patch('/:id/resolve', protect, contactController.resolveMessage);

export default router;