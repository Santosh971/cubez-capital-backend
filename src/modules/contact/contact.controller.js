import * as contactService from './contact.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { sendContactNotification } from '../../utils/email.js';

/**
 * @desc    Create a new contact message (Public)
 * @route   POST /api/contact
 * @access  Public
 */
const createContactMessage = asyncHandler(async (req, res) => {
  const contact = await contactService.createContactMessage(req.body);

  // Send email notification to admin
  try {
    await sendContactNotification(req.body);
  } catch (error) {
    console.error('Failed to send contact notification:', error);
  }

  return successResponse(res, contact, 'Message sent successfully', 201);
});

/**
 * @desc    Get all contact messages (Admin)
 * @route   GET /api/contact
 * @access  Private
 */
const getAllContactMessages = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, search } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (search) filters.search = search;

  const { messages, total } = await contactService.getAllContactMessages(page, limit, filters);

  return paginatedResponse(res, messages, page, limit, total, 'Contact messages retrieved successfully');
});

/**
 * @desc    Get contact message by ID
 * @route   GET /api/contact/:id
 * @access  Private
 */
const getContactMessageById = asyncHandler(async (req, res) => {
  const contact = await contactService.getContactMessageById(req.params.id);

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, contact, 'Contact message retrieved successfully');
});

/**
 * @desc    Update contact message
 * @route   PUT /api/contact/:id
 * @access  Private
 */
const updateContactMessage = asyncHandler(async (req, res) => {
  const contact = await contactService.updateContactMessage(req.params.id, req.body);

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, contact, 'Contact message updated successfully');
});

/**
 * @desc    Delete contact message
 * @route   DELETE /api/contact/:id
 * @access  Private
 */
const deleteContactMessage = asyncHandler(async (req, res) => {
  const contact = await contactService.deleteContactMessage(req.params.id);

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, null, 'Contact message deleted successfully');
});

/**
 * @desc    Reply to contact message
 * @route   POST /api/contact/:id/reply
 * @access  Private
 */
const replyToMessage = asyncHandler(async (req, res) => {
  const { replyMessage } = req.body;

  if (!replyMessage) {
    return errorResponse(res, 'Reply message is required', 400);
  }

  const contact = await contactService.replyToMessage(
    req.params.id,
    req.admin._id,
    replyMessage
  );

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, contact, 'Reply sent successfully');
});

/**
 * @desc    Mark message as read
 * @route   PATCH /api/contact/:id/read
 * @access  Private
 */
const markAsRead = asyncHandler(async (req, res) => {
  const contact = await contactService.markAsRead(req.params.id);

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, contact, 'Message marked as read');
});

/**
 * @desc    Resolve message
 * @route   PATCH /api/contact/:id/resolve
 * @access  Private
 */
const resolveMessage = asyncHandler(async (req, res) => {
  const contact = await contactService.resolveMessage(req.params.id);

  if (!contact) {
    return errorResponse(res, 'Contact message not found', 404);
  }

  return successResponse(res, contact, 'Message marked as resolved');
});

/**
 * @desc    Get contact message statistics
 * @route   GET /api/contact/stats
 * @access  Private
 */
const getContactStats = asyncHandler(async (req, res) => {
  const stats = await contactService.getContactStats();
  return successResponse(res, stats, 'Contact statistics retrieved successfully');
});

export {
  createContactMessage,
  getAllContactMessages,
  getContactMessageById,
  updateContactMessage,
  deleteContactMessage,
  replyToMessage,
  markAsRead,
  resolveMessage,
  getContactStats
};