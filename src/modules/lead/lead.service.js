import Lead from '../../models/Lead.js';

/**
 * Create a new lead
 */
const createLead = async (leadData) => {
  const lead = await Lead.create(leadData);
  return lead;
};

/**
 * Get lead by ID
 */
const getLeadById = async (id) => {
  const lead = await Lead.findById(id).populate('assignedTo', 'name email');
  return lead;
};

/**
 * Get all leads with pagination and filtering
 */
const getAllLeads = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;

  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.source) {
    query.source = filters.source;
  }

  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { email: { $regex: filters.search, $options: 'i' } },
      { company: { $regex: filters.search, $options: 'i' } }
    ];
  }

  const leads = await Lead.find(query)
    .populate('assignedTo', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Lead.countDocuments(query);

  return { leads, total };
};

/**
 * Update lead
 */
const updateLead = async (id, updateData) => {
  const lead = await Lead.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('assignedTo', 'name email');
  return lead;
};

/**
 * Delete lead
 */
const deleteLead = async (id) => {
  const lead = await Lead.findByIdAndDelete(id);
  return lead;
};

/**
 * Update lead status
 */
const updateLeadStatus = async (id, status) => {
  const lead = await Lead.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'name email');
  return lead;
};

/**
 * Assign lead to admin
 */
const assignLead = async (id, adminId) => {
  const lead = await Lead.findByIdAndUpdate(
    id,
    { assignedTo: adminId },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'name email');
  return lead;
};

/**
 * Get leads statistics
 */
const getLeadStats = async () => {
  const stats = await Lead.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const total = await Lead.countDocuments();

  return { stats, total };
};

export {
  createLead,
  getLeadById,
  getAllLeads,
  updateLead,
  deleteLead,
  updateLeadStatus,
  assignLead,
  getLeadStats
};