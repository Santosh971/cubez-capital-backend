import { Router } from 'express';
import { body } from 'express-validator';
import * as opportunityController from './opportunity.controller.js';
import { protect } from '../../middleware/auth.js';

const router = Router();

// Validation rules
const createOpportunityValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('type').optional().isIn(['investment', 'partnership', 'job', 'other']),
  body('location').optional().trim(),
  body('requirements').optional().trim(),
  body('benefits').optional().trim(),
  body('deadline').optional().isISO8601().withMessage('Invalid deadline format'),
  body('status').optional().isIn(['draft', 'active', 'closed'])
];

const updateOpportunityValidation = [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('type').optional().isIn(['investment', 'partnership', 'job', 'other']),
  body('location').optional().trim(),
  body('requirements').optional().trim(),
  body('benefits').optional().trim(),
  body('deadline').optional().isISO8601().withMessage('Invalid deadline format'),
  body('status').optional().isIn(['draft', 'active', 'closed'])
];

const updateStatusValidation = [
  body('status').isIn(['draft', 'active', 'closed']).withMessage('Invalid status')
];

const addApplicantValidation = [
  body('leadId').notEmpty().withMessage('Lead ID is required')
];

// Public routes
router.get('/public', opportunityController.getPublicOpportunities);
router.get('/public/:id', opportunityController.getPublicOpportunityById);

// Protected routes (Admin only)
router.post('/', protect, createOpportunityValidation, opportunityController.createOpportunity);
router.get('/', protect, opportunityController.getAllOpportunities);
router.get('/stats', protect, opportunityController.getOpportunityStats);
router.get('/:id', protect, opportunityController.getOpportunityById);
router.put('/:id', protect, updateOpportunityValidation, opportunityController.updateOpportunity);
router.delete('/:id', protect, opportunityController.deleteOpportunity);
router.patch('/:id/status', protect, updateStatusValidation, opportunityController.updateOpportunityStatus);
router.patch('/:id/featured', protect, opportunityController.toggleFeatured);
router.post('/:id/applicants', protect, addApplicantValidation, opportunityController.addApplicant);
router.delete('/:id/applicants/:leadId', protect, opportunityController.removeApplicant);

export default router;