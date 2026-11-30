/**
 * Requires a valid admin JWT (issued by POST /api/admin/auth/login).
 * Attaches req.adminId / req.adminName / req.adminRole.
 */

import jwt from 'jsonwebtoken';
import { jwtConfig, isJwtConfigured } from '../../config/jwt.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!isJwtConfigured() || !authHeader.startsWith('Bearer ')) {
    return ApiResponse.fail(res, 'Authentication required', 401);
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), jwtConfig.secret);
    if (!payload.adminId) throw new Error('Not an admin token');
    req.adminId = payload.adminId;
    req.adminName = payload.adminName;
    req.adminRole = payload.adminRole;
    next();
  } catch {
    return ApiResponse.fail(res, 'Invalid or expired session — please log in again', 401);
  }
}

/** Restricts a route to one or more roles. Usage: requireAdminRole('super_admin') */
export function requireAdminRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.adminRole)) {
      return ApiResponse.forbidden(res, 'You do not have permission to perform this action');
    }
    next();
  };
}

export default requireAdminAuth;
