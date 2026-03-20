import Opportunity from '../../models/Opportunity.js';

/**
 * Create a new opportunity
 */
const createOpportunity = async (opportunityData) => {
  const opportunity = await Opportunity.create(opportunityData);
  return opportunity;
};

/**
 * Get opportunity by ID
 */
const getOpportunityById = async (id) => {
  const opportunity = await Opportunity.findById(id)
    .populate('createdBy', 'name email')
    .populate('applicants');
  return opportunity;
};

/**
 * Get all opportunities with pagination and filtering
 */
const getAllOpportunities = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;

  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.type) {
    query.type = filters.type;
  }

  if (filters.isFeatured !== undefined) {
    query.isFeatured = filters.isFeatured;
  }

  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } }
    ];
  }

  const opportunities = await Opportunity.find(query)
    .populate('createdBy', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ isFeatured: -1, createdAt: -1 });

  const total = await Opportunity.countDocuments(query);

  return { opportunities, total };
};

/**
 * Get public opportunities (only active)
 */
const getPublicOpportunities = async (filters = {}) => {
  const query = { status: 'active' };

  if (filters.type) {
    query.type = filters.type;
  }

  const opportunities = await Opportunity.find(query)
    .sort({ isFeatured: -1, createdAt: -1 });

  return opportunities;
};

/**
 * Update opportunity
 */
const updateOpportunity = async (id, updateData) => {
  const opportunity = await Opportunity.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'name email')
    .populate('applicants');
  return opportunity;
};

/**
 * Delete opportunity
 */
const deleteOpportunity = async (id) => {
  const opportunity = await Opportunity.findByIdAndDelete(id);
  return opportunity;
};

/**
 * Update opportunity status
 */
const updateOpportunityStatus = async (id, status) => {
  const opportunity = await Opportunity.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');
  return opportunity;
};

/**
 * Toggle featured status
 */
const toggleFeatured = async (id) => {
  const opportunity = await Opportunity.findById(id);
  if (!opportunity) return null;

  opportunity.isFeatured = !opportunity.isFeatured;
  await opportunity.save();
  return opportunity.populate('createdBy', 'name email');
};

/**
 * Add applicant to opportunity
 */
const addApplicant = async (id, leadId) => {
  const opportunity = await Opportunity.findByIdAndUpdate(
    id,
    { $addToSet: { applicants: leadId } },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email').populate('applicants');
  return opportunity;
};

/**
 * Remove applicant from opportunity
 */
const removeApplicant = async (id, leadId) => {
  const opportunity = await Opportunity.findByIdAndUpdate(
    id,
    { $pull: { applicants: leadId } },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email').populate('applicants');
  return opportunity;
};

/**
 * Get opportunity statistics
 */
const getOpportunityStats = async () => {
  const stats = await Opportunity.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const total = await Opportunity.countDocuments();
  const active = await Opportunity.countDocuments({ status: 'active' });

  return { stats, total, active };
};

export {
  createOpportunity,
  getOpportunityById,
  getAllOpportunities,
  getPublicOpportunities,
  updateOpportunity,
  deleteOpportunity,
  updateOpportunityStatus,
  toggleFeatured,
  addApplicant,
  removeApplicant,
  getOpportunityStats
};