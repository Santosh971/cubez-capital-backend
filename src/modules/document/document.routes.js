import { Router } from 'express';
import { body } from 'express-validator';
import * as documentController from './document.controller.js';
import { protect } from '../../middleware/auth.js';
import { uploadSingle } from '../../middleware/upload.js';

const router = Router();

// Validation rules
const updateDocumentValidation = [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim(),
  body('category').optional().isIn(['policy', 'report', 'legal', 'financial', 'other']),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean')
];

// Public routes
router.get('/public', documentController.getPublicDocuments);
router.get('/:id/download', documentController.downloadDocument);

// Protected routes (Admin only)
router.post('/', protect, uploadSingle('file'), documentController.uploadDocument);
router.get('/', protect, documentController.getAllDocuments);
router.get('/stats', protect, documentController.getDocumentStats);
router.get('/:id', protect, documentController.getDocumentById);
router.put('/:id', protect, updateDocumentValidation, documentController.updateDocument);
router.delete('/:id', protect, documentController.deleteDocument);
router.patch('/:id/public', protect, documentController.togglePublicStatus);

export default router;