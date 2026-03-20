import * as opportunityService from './opportunity.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';

/**
 * @desc    Create a new opportunity (Admin)
 * @route   POST /api/opportunities
 * @access  Private
 */
const createOpportunity = asyncHandler(async (req, res) => {
  const opportunityData = {
    ...req.body,
    createdBy: req.admin._id
  };

  const opportunity = await opportunityService.createOpportunity(opportunityData);
  return successResponse(res, opportunity, 'Opportunity created successfully', 201);
});

/**
 * @desc    Get all opportunities (Admin)
 * @route   GET /api/opportunities
 * @access  Private
 */
const getAllOpportunities = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, type, search, isFeatured } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (type) filters.type = type;
  if (search) filters.search = search;
  if (isFeatured !== undefined) filters.isFeatured = isFeatured === 'true';

  const { opportunities, total } = await opportunityService.getAllOpportunities(page, limit, filters);

  return paginatedResponse(res, opportunities, page, limit, total, 'Opportunities retrieved successfully');
});

/**
 * @desc    Get public opportunities (only active)
 * @route   GET /api/opportunities/public
 * @access  Public
 */
const getPublicOpportunities = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filters = {};
  if (type) filters.type = type;

  const opportunities = await opportunityService.getPublicOpportunities(filters);
  return successResponse(res, opportunities, 'Opportunities retrieved successfully');
});

/**
 * @desc    Get opportunity by ID
 * @route   GET /api/opportunities/:id
 * @access  Private
 */
const getOpportunityById = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.getOpportunityById(req.params.id);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Opportunity retrieved successfully');
});

/**
 * @desc    Get public opportunity by ID (only active)
 * @route   GET /api/opportunities/public/:id
 * @access  Public
 */
const getPublicOpportunityById = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.getOpportunityById(req.params.id);

  if (!opportunity || opportunity.status !== 'active') {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Opportunity retrieved successfully');
});

/**
 * @desc    Update opportunity
 * @route   PUT /api/opportunities/:id
 * @access  Private
 */
const updateOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.updateOpportunity(req.params.id, req.body);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Opportunity updated successfully');
});

/**
 * @desc    Delete opportunity
 * @route   DELETE /api/opportunities/:id
 * @access  Private
 */
const deleteOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.deleteOpportunity(req.params.id);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, null, 'Opportunity deleted successfully');
});

/**
 * @desc    Update opportunity status
 * @route   PATCH /api/opportunities/:id/status
 * @access  Private
 */
const updateOpportunityStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['draft', 'active', 'closed'].includes(status)) {
    return errorResponse(res, 'Invalid status', 400);
  }

  const opportunity = await opportunityService.updateOpportunityStatus(req.params.id, status);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Opportunity status updated successfully');
});

/**
 * @desc    Toggle featured status
 * @route   PATCH /api/opportunities/:id/featured
 * @access  Private
 */
const toggleFeatured = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.toggleFeatured(req.params.id);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Opportunity featured status toggled successfully');
});

/**
 * @desc    Add applicant to opportunity
 * @route   POST /api/opportunities/:id/applicants
 * @access  Private
 */
const addApplicant = asyncHandler(async (req, res) => {
  const { leadId } = req.body;

  if (!leadId) {
    return errorResponse(res, 'Lead ID is required', 400);
  }

  const opportunity = await opportunityService.addApplicant(req.params.id, leadId);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Applicant added successfully');
});

/**
 * @desc    Remove applicant from opportunity
 * @route   DELETE /api/opportunities/:id/applicants/:leadId
 * @access  Private
 */
const removeApplicant = asyncHandler(async (req, res) => {
  const opportunity = await opportunityService.removeApplicant(req.params.id, req.params.leadId);

  if (!opportunity) {
    return errorResponse(res, 'Opportunity not found', 404);
  }

  return successResponse(res, opportunity, 'Applicant removed successfully');
});

/**
 * @desc    Get opportunity statistics
 * @route   GET /api/opportunities/stats
 * @access  Private
 */
const getOpportunityStats = asyncHandler(async (req, res) => {
  const stats = await opportunityService.getOpportunityStats();
  return successResponse(res, stats, 'Opportunity statistics retrieved successfully');
});

export {
  createOpportunity,
  getAllOpportunities,
  getPublicOpportunities,
  getOpportunityById,
  getPublicOpportunityById,
  updateOpportunity,
  deleteOpportunity,
  updateOpportunityStatus,
  toggleFeatured,
  addApplicant,
  removeApplicant,
  getOpportunityStats
};