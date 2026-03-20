import * as leadService from './lead.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { sendLeadNotification } from '../../utils/email.js';

/**
 * @desc    Create a new lead (Public)
 * @route   POST /api/leads
 * @access  Public
 */
const createLead = asyncHandler(async (req, res) => {
  const lead = await leadService.createLead(req.body);

  // Send email notification to admin
  try {
    await sendLeadNotification(req.body);
  } catch (error) {
    console.error('Failed to send lead notification:', error);
  }

  return successResponse(res, lead, 'Lead created successfully', 201);
});

/**
 * @desc    Get all leads (Admin)
 * @route   GET /api/leads
 * @access  Private
 */
const getAllLeads = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, source, search } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (source) filters.source = source;
  if (search) filters.search = search;

  const { leads, total } = await leadService.getAllLeads(page, limit, filters);

  return paginatedResponse(res, leads, page, limit, total, 'Leads retrieved successfully');
});

/**
 * @desc    Get lead by ID
 * @route   GET /api/leads/:id
 * @access  Private
 */
const getLeadById = asyncHandler(async (req, res) => {
  const lead = await leadService.getLeadById(req.params.id);

  if (!lead) {
    return errorResponse(res, 'Lead not found', 404);
  }

  return successResponse(res, lead, 'Lead retrieved successfully');
});

/**
 * @desc    Update lead
 * @route   PUT /api/leads/:id
 * @access  Private
 */
const updateLead = asyncHandler(async (req, res) => {
  const lead = await leadService.updateLead(req.params.id, req.body);

  if (!lead) {
    return errorResponse(res, 'Lead not found', 404);
  }

  return successResponse(res, lead, 'Lead updated successfully');
});

/**
 * @desc    Delete lead
 * @route   DELETE /api/leads/:id
 * @access  Private
 */
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await leadService.deleteLead(req.params.id);

  if (!lead) {
    return errorResponse(res, 'Lead not found', 404);
  }

  return successResponse(res, null, 'Lead deleted successfully');
});

/**
 * @desc    Update lead status
 * @route   PATCH /api/leads/:id/status
 * @access  Private
 */
const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return errorResponse(res, 'Status is required', 400);
  }

  const lead = await leadService.updateLeadStatus(req.params.id, status);

  if (!lead) {
    return errorResponse(res, 'Lead not found', 404);
  }

  return successResponse(res, lead, 'Lead status updated successfully');
});

/**
 * @desc    Assign lead to admin
 * @route   PATCH /api/leads/:id/assign
 * @access  Private
 */
const assignLead = asyncHandler(async (req, res) => {
  const { adminId } = req.body;

  if (!adminId) {
    return errorResponse(res, 'Admin ID is required', 400);
  }

  const lead = await leadService.assignLead(req.params.id, adminId);

  if (!lead) {
    return errorResponse(res, 'Lead not found', 404);
  }

  return successResponse(res, lead, 'Lead assigned successfully');
});

/**
 * @desc    Get lead statistics
 * @route   GET /api/leads/stats
 * @access  Private
 */
const getLeadStats = asyncHandler(async (req, res) => {
  const stats = await leadService.getLeadStats();
  return successResponse(res, stats, 'Lead statistics retrieved successfully');
});

export {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  deleteLead,
  updateLeadStatus,
  assignLead,
  getLeadStats
};