import Admin from '../../models/Admin.js';
import { generateToken } from '../../utils/token.js';

/**
 * Create a new admin
 */
const createAdmin = async (adminData) => {
  const admin = await Admin.create(adminData);
  return admin;
};

/**
 * Get admin by email
 */
const getAdminByEmail = async (email) => {
  const admin = await Admin.findOne({ email });
  return admin;
};

/**
 * Get admin by ID
 */
const getAdminById = async (id) => {
  const admin = await Admin.findById(id).select('-password');
  return admin;
};

/**
 * Authenticate admin
 */
const authenticateAdmin = async (email, password) => {
  const admin = await Admin.findOne({ email }).select('+password');

  if (!admin) {
    return null;
  }

  const isMatch = await admin.comparePassword(password);

  if (!isMatch) {
    return null;
  }

  // Update last login
  admin.lastLogin = new Date();
  await admin.save();

  return admin;
};

/**
 * Generate auth token for admin
 */
const generateAuthToken = (admin) => {
  return generateToken({ id: admin._id, role: admin.role });
};

/**
 * Update admin
 */
const updateAdmin = async (id, updateData) => {
  const admin = await Admin.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).select('-password');
  return admin;
};

/**
 * Delete admin
 */
const deleteAdmin = async (id) => {
  const admin = await Admin.findByIdAndDelete(id);
  return admin;
};

/**
 * Get all admins with pagination
 */
const getAllAdmins = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const admins = await Admin.find()
    .select('-password')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Admin.countDocuments();

  return { admins, total };
};

/**
 * Update admin password
 */
const updatePassword = async (id, newPassword) => {
  const admin = await Admin.findById(id);
  admin.password = newPassword;
  await admin.save();
  return admin;
};

export {
  createAdmin,
  getAdminByEmail,
  getAdminById,
  authenticateAdmin,
  generateAuthToken,
  updateAdmin,
  deleteAdmin,
  getAllAdmins,
  updatePassword
};