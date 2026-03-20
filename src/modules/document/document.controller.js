import * as documentService from './document.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { deleteFromCloudinary } from '../../middleware/upload.js';

/**
 * @desc    Upload a new document (Admin)
 * @route   POST /api/documents
 * @access  Private
 */
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'Please upload a file', 400);
  }

  const { title, description, category, isPublic } = req.body;
  const cloudinaryResult = req.file.cloudinaryResult;

  const documentData = {
    title: title || req.file.originalname,
    description,
    fileName: req.file.originalname,
    fileUrl: cloudinaryResult.secure_url,
    publicId: cloudinaryResult.public_id,
    fileSize: cloudinaryResult.bytes || req.file.size,
    fileType: req.file.mimetype,
    category: category || 'other',
    isPublic: isPublic === 'true' || isPublic === true,
    uploadedBy: req.admin._id
  };

  const document = await documentService.createDocument(documentData);
  return successResponse(res, document, 'Document uploaded successfully', 201);
});

/**
 * @desc    Get all documents (Admin)
 * @route   GET /api/documents
 * @access  Private
 */
const getAllDocuments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { category, search, isPublic } = req.query;

  const filters = {};
  if (category) filters.category = category;
  if (search) filters.search = search;
  if (isPublic !== undefined) filters.isPublic = isPublic === 'true';

  const { documents, total } = await documentService.getAllDocuments(page, limit, filters);

  return paginatedResponse(res, documents, page, limit, total, 'Documents retrieved successfully');
});

/**
 * @desc    Get public documents
 * @route   GET /api/documents/public
 * @access  Public
 */
const getPublicDocuments = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filters = {};
  if (category) filters.category = category;

  const documents = await documentService.getPublicDocuments(filters);
  return successResponse(res, documents, 'Documents retrieved successfully');
});

/**
 * @desc    Get document by ID
 * @route   GET /api/documents/:id
 * @access  Private
 */
const getDocumentById = asyncHandler(async (req, res) => {
  const document = await documentService.getDocumentById(req.params.id);

  if (!document) {
    return errorResponse(res, 'Document not found', 404);
  }

  return successResponse(res, document, 'Document retrieved successfully');
});

/**
 * @desc    Update document
 * @route   PUT /api/documents/:id
 * @access  Private
 */
const updateDocument = asyncHandler(async (req, res) => {
  const document = await documentService.updateDocument(req.params.id, req.body);

  if (!document) {
    return errorResponse(res, 'Document not found', 404);
  }

  return successResponse(res, document, 'Document updated successfully');
});

/**
 * @desc    Delete document
 * @route   DELETE /api/documents/:id
 * @access  Private
 */
const deleteDocument = asyncHandler(async (req, res) => {
  const document = await documentService.getDocumentById(req.params.id);

  if (!document) {
    return errorResponse(res, 'Document not found', 404);
  }

  // Delete file from Cloudinary
  try {
    await deleteFromCloudinary(document.publicId);
  } catch (error) {
    console.error('Error deleting file from Cloudinary:', error);
    // Continue with document deletion even if Cloudinary deletion fails
  }

  await documentService.deleteDocument(req.params.id);
  return successResponse(res, null, 'Document deleted successfully');
});

/**
 * @desc    Download document
 * @route   GET /api/documents/:id/download
 * @access  Public (for public documents) / Private (for all documents)
 */
const downloadDocument = asyncHandler(async (req, res) => {
  const document = await documentService.getDocumentById(req.params.id);

  if (!document) {
    return errorResponse(res, 'Document not found', 404);
  }

  // Check access permission
  if (!document.isPublic && !req.admin) {
    return errorResponse(res, 'Not authorized to access this document', 401);
  }

  // Increment download count
  await documentService.incrementDownloadCount(req.params.id);

  // Redirect to Cloudinary URL for direct access
  return res.redirect(document.fileUrl);
});

/**
 * @desc    Toggle public status
 * @route   PATCH /api/documents/:id/public
 * @access  Private
 */
const togglePublicStatus = asyncHandler(async (req, res) => {
  const document = await documentService.togglePublicStatus(req.params.id);

  if (!document) {
    return errorResponse(res, 'Document not found', 404);
  }

  return successResponse(res, document, 'Document public status toggled successfully');
});

/**
 * @desc    Get document statistics
 * @route   GET /api/documents/stats
 * @access  Private
 */
const getDocumentStats = asyncHandler(async (req, res) => {
  const stats = await documentService.getDocumentStats();
  return successResponse(res, stats, 'Document statistics retrieved successfully');
});

export {
  uploadDocument,
  getAllDocuments,
  getPublicDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  downloadDocument,
  togglePublicStatus,
  getDocumentStats
};