import { Router } from 'express';
import adminRoutes from '../modules/admin/admin.routes.js';
import leadRoutes from '../modules/lead/lead.routes.js';
import contactRoutes from '../modules/contact/contact.routes.js';
import faqRoutes from '../modules/faq/faq.routes.js';
import opportunityRoutes from '../modules/opportunity/opportunity.routes.js';
import documentRoutes from '../modules/document/document.routes.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
router.use('/admin', adminRoutes);
router.use('/leads', leadRoutes);
router.use('/contact', contactRoutes);
router.use('/faqs', faqRoutes);
router.use('/opportunities', opportunityRoutes);
router.use('/documents', documentRoutes);

export default router;