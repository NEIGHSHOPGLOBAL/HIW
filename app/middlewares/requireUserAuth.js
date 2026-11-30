/**
 * Requires a valid homeowner JWT (issued by POST /api/auth/otp/verify).
 * Mirrors requireProfessionalAuth.js.
 */

import jwt from 'jsonwebtoken';
import { jwtConfig, isJwtConfigured } from '../../config/jwt.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export function requireUserAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!isJwtConfigured() || !authHeader.startsWith('Bearer ')) {
    return ApiResponse.fail(res, 'Authentication required', 401);
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), jwtConfig.secret);
    if (!payload.userId) throw new Error('Not a user token');
    req.userId = payload.userId;
    next();
  } catch {
    return ApiResponse.fail(res, 'Invalid or expired session — please log in again', 401);
  }
}

export default requireUserAuth;
