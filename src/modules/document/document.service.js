import Document from '../../models/Document.js';

/**
 * Create a new document
 */
const createDocument = async (documentData) => {
  const document = await Document.create(documentData);
  return document;
};

/**
 * Get document by ID
 */
const getDocumentById = async (id) => {
  const document = await Document.findById(id)
    .populate('uploadedBy', 'name email');
  return document;
};

/**
 * Get all documents with pagination and filtering
 */
const getAllDocuments = async (page = 1, limit = 10, filters = {}) => {
  const skip = (page - 1) * limit;

  const query = {};

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.isPublic !== undefined) {
    query.isPublic = filters.isPublic;
  }

  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } }
    ];
  }

  const documents = await Document.find(query)
    .populate('uploadedBy', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Document.countDocuments(query);

  return { documents, total };
};

/**
 * Get public documents
 */
const getPublicDocuments = async (filters = {}) => {
  const query = { isPublic: true };

  if (filters.category) {
    query.category = filters.category;
  }

  const documents = await Document.find(query)
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  return documents;
};

/**
 * Update document
 */
const updateDocument = async (id, updateData) => {
  const document = await Document.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('uploadedBy', 'name email');
  return document;
};

/**
 * Delete document
 */
const deleteDocument = async (id) => {
  const document = await Document.findByIdAndDelete(id);
  return document;
};

/**
 * Increment download count
 */
const incrementDownloadCount = async (id) => {
  const document = await Document.findByIdAndUpdate(
    id,
    { $inc: { downloadCount: 1 } },
    { new: true }
  );
  return document;
};

/**
 * Toggle public status
 */
const togglePublicStatus = async (id) => {
  const document = await Document.findById(id);
  if (!document) return null;

  document.isPublic = !document.isPublic;
  await document.save();
  return document.populate('uploadedBy', 'name email');
};

/**
 * Get document statistics
 */
const getDocumentStats = async () => {
  const stats = await Document.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalDownloads: { $sum: '$downloadCount' }
      }
    }
  ]);

  const total = await Document.countDocuments();
  const totalDownloads = await Document.aggregate([
    { $group: { _id: null, total: { $sum: '$downloadCount' } } }
  ]);

  return {
    stats,
    total,
    totalDownloads: totalDownloads[0]?.total || 0
  };
};

export {
  createDocument,
  getDocumentById,
  getAllDocuments,
  getPublicDocuments,
  updateDocument,
  deleteDocument,
  incrementDownloadCount,
  togglePublicStatus,
  getDocumentStats
};