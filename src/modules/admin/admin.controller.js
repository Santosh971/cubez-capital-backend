import * as adminService from './admin.service.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/errorHandler.js';

/**
 * @desc    Admin login
 * @route   POST /api/admin/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return errorResponse(res, 'Please provide email and password', 400);
  }

  const admin = await adminService.authenticateAdmin(email, password);

  if (!admin) {
    return errorResponse(res, 'Invalid credentials', 401);
  }

  if (!admin.isActive) {
    return errorResponse(res, 'Admin account is deactivated', 401);
  }

  const token = adminService.generateAuthToken(admin);

  return successResponse(res, {
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role
    },
    token
  }, 'Login successful');
});

/**
 * @desc    Create new admin (Superadmin only)
 * @route   POST /api/admin
 * @access  Private/Superadmin
 */
const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingAdmin = await adminService.getAdminByEmail(email);
  if (existingAdmin) {
    return errorResponse(res, 'Admin with this email already exists', 400);
  }

  const admin = await adminService.createAdmin({ name, email, password, role });

  return successResponse(res, {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role
  }, 'Admin created successfully', 201);
});

/**
 * @desc    Get current admin profile
 * @route   GET /api/admin/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const admin = await adminService.getAdminById(req.admin._id);
  return successResponse(res, admin, 'Profile retrieved successfully');
});

/**
 * @desc    Update admin profile
 * @route   PUT /api/admin/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const admin = await adminService.updateAdmin(req.admin._id, { name });
  return successResponse(res, admin, 'Profile updated successfully');
});

/**
 * @desc    Update admin password
 * @route   PUT /api/admin/password
 * @access  Private
 */
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Verify current password
  const admin = await adminService.authenticateAdmin(req.admin.email, currentPassword);
  if (!admin) {
    return errorResponse(res, 'Current password is incorrect', 400);
  }

  await adminService.updatePassword(req.admin._id, newPassword);
  return successResponse(res, null, 'Password updated successfully');
});

/**
 * @desc    Get all admins (Superadmin only)
 * @route   GET /api/admin
 * @access  Private/Superadmin
 */
const getAllAdmins = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const { admins, total } = await adminService.getAllAdmins(page, limit);

  return paginatedResponse(res, admins, page, limit, total, 'Admins retrieved successfully');
});

/**
 * @desc    Get admin by ID (Superadmin only)
 * @route   GET /api/admin/:id
 * @access  Private/Superadmin
 */
const getAdminById = asyncHandler(async (req, res) => {
  const admin = await adminService.getAdminById(req.params.id);

  if (!admin) {
    return errorResponse(res, 'Admin not found', 404);
  }

  return successResponse(res, admin, 'Admin retrieved successfully');
});

/**
 * @desc    Update admin (Superadmin only)
 * @route   PUT /api/admin/:id
 * @access  Private/Superadmin
 */
const updateAdmin = asyncHandler(async (req, res) => {
  const { name, role, isActive } = req.body;

  const admin = await adminService.updateAdmin(req.params.id, { name, role, isActive });

  if (!admin) {
    return errorResponse(res, 'Admin not found', 404);
  }

  return successResponse(res, admin, 'Admin updated successfully');
});

/**
 * @desc    Delete admin (Superadmin only)
 * @route   DELETE /api/admin/:id
 * @access  Private/Superadmin
 */
const deleteAdmin = asyncHandler(async (req, res) => {
  const admin = await adminService.deleteAdmin(req.params.id);

  if (!admin) {
    return errorResponse(res, 'Admin not found', 404);
  }

  return successResponse(res, null, 'Admin deleted successfully');
});

export {
  login,
  createAdmin,
  getProfile,
  updateProfile,
  updatePassword,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin
};