import Admin from '../models/Admin.js';
import { verifyToken } from '../utils/token.js';
import { errorResponse } from '../utils/response.js';

/**
 * Protect routes - verify JWT token
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 'Not authorized to access this route', 401);
    }

    // Verify token
    const decoded = verifyToken(token);

    if (!decoded) {
      return errorResponse(res, 'Invalid token', 401);
    }

    // Get admin from token
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return errorResponse(res, 'Admin not found', 401);
    }

    if (!admin.isActive) {
      return errorResponse(res, 'Admin account is deactivated', 401);
    }

    req.admin = admin;
    next();
  } catch (error) {
    return errorResponse(res, 'Not authorized to access this route', 401);
  }
};

/**
 * Restrict to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return errorResponse(res, 'Not authorized to perform this action', 403);
    }
    next();
  };
};

export { protect, restrictTo };