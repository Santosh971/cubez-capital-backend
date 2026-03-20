import * as faqService from './faq.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';

/**
 * @desc    Create a new FAQ (Admin)
 * @route   POST /api/faqs
 * @access  Private
 */
const createFAQ = asyncHandler(async (req, res) => {
  const faqData = {
    ...req.body,
    createdBy: req.admin._id
  };

  const faq = await faqService.createFAQ(faqData);
  return successResponse(res, faq, 'FAQ created successfully', 201);
});

/**
 * @desc    Get all FAQs (Admin - includes inactive)
 * @route   GET /api/faqs
 * @access  Private
 */
const getAllFAQs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { category, search } = req.query;

  const filters = { includeInactive: true };
  if (category) filters.category = category;
  if (search) filters.search = search;

  const { faqs, total } = await faqService.getAllFAQs(page, limit, filters);

  return paginatedResponse(res, faqs, page, limit, total, 'FAQs retrieved successfully');
});

/**
 * @desc    Get public FAQs (only active)
 * @route   GET /api/faqs/public
 * @access  Public
 */
const getPublicFAQs = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filters = {};
  if (category) filters.category = category;

  const faqs = await faqService.getPublicFAQs(filters);
  return successResponse(res, faqs, 'FAQs retrieved successfully');
});

/**
 * @desc    Get FAQ by ID
 * @route   GET /api/faqs/:id
 * @access  Private
 */
const getFAQById = asyncHandler(async (req, res) => {
  const faq = await faqService.getFAQById(req.params.id);

  if (!faq) {
    return errorResponse(res, 'FAQ not found', 404);
  }

  return successResponse(res, faq, 'FAQ retrieved successfully');
});

/**
 * @desc    Update FAQ
 * @route   PUT /api/faqs/:id
 * @access  Private
 */
const updateFAQ = asyncHandler(async (req, res) => {
  const faq = await faqService.updateFAQ(req.params.id, req.body);

  if (!faq) {
    return errorResponse(res, 'FAQ not found', 404);
  }

  return successResponse(res, faq, 'FAQ updated successfully');
});

/**
 * @desc    Delete FAQ
 * @route   DELETE /api/faqs/:id
 * @access  Private
 */
const deleteFAQ = asyncHandler(async (req, res) => {
  const faq = await faqService.deleteFAQ(req.params.id);

  if (!faq) {
    return errorResponse(res, 'FAQ not found', 404);
  }

  return successResponse(res, null, 'FAQ deleted successfully');
});

/**
 * @desc    Toggle FAQ active status
 * @route   PATCH /api/faqs/:id/toggle
 * @access  Private
 */
const toggleFAQStatus = asyncHandler(async (req, res) => {
  const faq = await faqService.toggleFAQStatus(req.params.id);

  if (!faq) {
    return errorResponse(res, 'FAQ not found', 404);
  }

  return successResponse(res, faq, 'FAQ status toggled successfully');
});

/**
 * @desc    Update FAQ order
 * @route   PATCH /api/faqs/:id/order
 * @access  Private
 */
const updateFAQOrder = asyncHandler(async (req, res) => {
  const { order } = req.body;

  if (typeof order !== 'number') {
    return errorResponse(res, 'Order must be a number', 400);
  }

  const faq = await faqService.updateFAQOrder(req.params.id, order);

  if (!faq) {
    return errorResponse(res, 'FAQ not found', 404);
  }

  return successResponse(res, faq, 'FAQ order updated successfully');
});

/**
 * @desc    Get FAQ categories
 * @route   GET /api/faqs/categories
 * @access  Public
 */
const getFAQCategories = asyncHandler(async (req, res) => {
  const categories = await faqService.getFAQCategories();
  return successResponse(res, categories, 'FAQ categories retrieved successfully');
});

export {
  createFAQ,
  getAllFAQs,
  getPublicFAQs,
  getFAQById,
  updateFAQ,
  deleteFAQ,
  toggleFAQStatus,
  updateFAQOrder,
  getFAQCategories
};