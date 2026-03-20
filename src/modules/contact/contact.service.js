import ContactMessage from '../../models/ContactMessage.js';

/**
 * Create a new contact message
 */
const createContactMessage = async (contactData) => {
  const contact = await ContactMessage.create(contactData);
  return contact;
};

/**
 * Get contact message by ID
 */
const getContactMessageById = async (id) => {
  const contact = await ContactMessage.findById(id).populate('repliedBy', 'name email');
  return contact;
};

/**
 * Get all contact messages with pagination and filtering
 */
const getAllContactMessages = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;

  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { email: { $regex: filters.search, $options: 'i' } },
      { subject: { $regex: filters.search, $options: 'i' } }
    ];
  }

  const messages = await ContactMessage.find(query)
    .populate('repliedBy', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await ContactMessage.countDocuments(query);

  return { messages, total };
};

/**
 * Update contact message
 */
const updateContactMessage = async (id, updateData) => {
  const contact = await ContactMessage.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('repliedBy', 'name email');
  return contact;
};

/**
 * Delete contact message
 */
const deleteContactMessage = async (id) => {
  const contact = await ContactMessage.findByIdAndDelete(id);
  return contact;
};

/**
 * Reply to contact message
 */
const replyToMessage = async (id, adminId, replyMessage) => {
  const contact = await ContactMessage.findByIdAndUpdate(
    id,
    {
      status: 'replied',
      replyMessage,
      repliedAt: new Date(),
      repliedBy: adminId
    },
    { new: true, runValidators: true }
  ).populate('repliedBy', 'name email');
  return contact;
};

/**
 * Mark message as read
 */
const markAsRead = async (id) => {
  const contact = await ContactMessage.findByIdAndUpdate(
    id,
    { status: 'read' },
    { new: true, runValidators: true }
  ).populate('repliedBy', 'name email');
  return contact;
};

/**
 * Resolve message
 */
const resolveMessage = async (id) => {
  const contact = await ContactMessage.findByIdAndUpdate(
    id,
    { status: 'resolved' },
    { new: true, runValidators: true }
  ).populate('repliedBy', 'name email');
  return contact;
};

/**
 * Get contact message statistics
 */
const getContactStats = async () => {
  const stats = await ContactMessage.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const total = await ContactMessage.countDocuments();

  return { stats, total };
};

export {
  createContactMessage,
  getContactMessageById,
  getAllContactMessages,
  updateContactMessage,
  deleteContactMessage,
  replyToMessage,
  markAsRead,
  resolveMessage,
  getContactStats
};