import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { errorResponse } from '../utils/apiResponse.js';
import { ROLE_LEVELS } from '../utils/constants.js';

/**
 * Protect routes by verifying JWT in Authorization Bearer header
 */
export const authenticate = (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 'Access denied. No authentication token provided.', 401);
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    req.user = decoded; // { id, role, level, email, spiritualName, templeId, centerId, categoryId, devoteeId }
    next();
  } catch (error) {
    return errorResponse(res, 'Invalid or expired authentication token.', 401);
  }
};

/**
 * Optional Authentication Middleware
 * Decodes JWT if present without throwing 401 if missing
 */
export const optionalAuth = (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      req.user = decoded;
    } catch (e) {
      // Invalid/expired token, let it proceed with req.user undefined
    }
  }

  next();
};

/**
 * Role-based Authorization Guard
 * Accepts allowed roles, e.g. authorize('SUPER_ADMIN', 'TEMPLE_ADMIN')
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(res, `Forbidden: Role '${req.user?.role}' is not authorized to access this resource.`, 403);
    }
    next();
  };
};

/**
 * Level-based Authorization Guard (0 = Super Admin, 1 = Temple, 2 = Category, 3 = Center, 4 = Devotee)
 * Accepts maximum allowed level, e.g. authorizeLevelUpTo(2) allows level 0, 1, 2
 */
export const authorizeLevelUpTo = (maxLevel) => {
  return (req, res, next) => {
    const userLevel = req.user?.level ?? ROLE_LEVELS[req.user?.role];
    if (userLevel === undefined || userLevel > maxLevel) {
      return errorResponse(res, `Forbidden: Requires Level ${maxLevel} privilege or higher.`, 403);
    }
    next();
  };
};
