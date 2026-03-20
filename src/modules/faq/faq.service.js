import FAQ from '../../models/FAQ.js';

/**
 * Create a new FAQ
 */
const createFAQ = async (faqData) => {
  const faq = await FAQ.create(faqData);
  return faq;
};

/**
 * Get FAQ by ID
 */
const getFAQById = async (id) => {
  const faq = await FAQ.findById(id).populate('createdBy', 'name email');
  return faq;
};

/**
 * Get all FAQs with pagination and filtering
 */
const getAllFAQs = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;

  const query = { isActive: true };

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.search) {
    query.$or = [
      { question: { $regex: filters.search, $options: 'i' } },
      { answer: { $regex: filters.search, $options: 'i' } }
    ];
  }

  // Admin can see inactive FAQs
  if (filters.includeInactive) {
    delete query.isActive;
  }

  const faqs = await FAQ.find(query)
    .populate('createdBy', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ order: 1, createdAt: -1 });

  const total = await FAQ.countDocuments(query);

  return { faqs, total };
};

/**
 * Get public FAQs (only active)
 */
const getPublicFAQs = async (filters = {}) => {
  const query = { isActive: true };

  if (filters.category) {
    query.category = filters.category;
  }

  const faqs = await FAQ.find(query)
    .sort({ order: 1, createdAt: -1 });

  return faqs;
};

/**
 * Update FAQ
 */
const updateFAQ = async (id, updateData) => {
  const faq = await FAQ.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');
  return faq;
};

/**
 * Delete FAQ
 */
const deleteFAQ = async (id) => {
  const faq = await FAQ.findByIdAndDelete(id);
  return faq;
};

/**
 * Toggle FAQ active status
 */
const toggleFAQStatus = async (id) => {
  const faq = await FAQ.findById(id);
  if (!faq) return null;

  faq.isActive = !faq.isActive;
  await faq.save();
  return faq.populate('createdBy', 'name email');
};

/**
 * Update FAQ order
 */
const updateFAQOrder = async (id, order) => {
  const faq = await FAQ.findByIdAndUpdate(
    id,
    { order },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');
  return faq;
};

/**
 * Get FAQ categories
 */
const getFAQCategories = async () => {
  const categories = await FAQ.distinct('category');
  return categories;
};

export {
  createFAQ,
  getFAQById,
  getAllFAQs,
  getPublicFAQs,
  updateFAQ,
  deleteFAQ,
  toggleFAQStatus,
  updateFAQOrder,
  getFAQCategories
};