import { Router } from 'express';
import { body, query } from 'express-validator';
import * as leadController from './lead.controller.js';
import { protect } from '../../middleware/auth.js';

const router = Router();

// Validation rules
const createLeadValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim(),
  body('company').optional().trim(),
  body('interest').optional().trim(),
  body('message').optional().trim(),
  body('source').optional().isIn(['website', 'referral', 'social', 'other'])
];

const updateLeadValidation = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim(),
  body('company').optional().trim(),
  body('interest').optional().trim(),
  body('message').optional().trim(),
  body('notes').optional().trim()
];

const updateStatusValidation = [
  body('status').isIn(['new', 'contacted', 'qualified', 'converted', 'lost'])
    .withMessage('Invalid status')
];

const assignLeadValidation = [
  body('adminId').notEmpty().withMessage('Admin ID is required')
];

// Public routes
router.post('/', createLeadValidation, leadController.createLead);

// Protected routes (Admin only)
router.get('/', protect, leadController.getAllLeads);
router.get('/stats', protect, leadController.getLeadStats);
router.get('/:id', protect, leadController.getLeadById);
router.put('/:id', protect, updateLeadValidation, leadController.updateLead);
router.delete('/:id', protect, leadController.deleteLead);
router.patch('/:id/status', protect, updateStatusValidation, leadController.updateLeadStatus);
router.patch('/:id/assign', protect, assignLeadValidation, leadController.assignLead);

export default router;