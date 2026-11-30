/**
 * Requires a valid professional JWT (issued by POST /api/professionals/login).
 */

import jwt from 'jsonwebtoken';
import { jwtConfig, isJwtConfigured } from '../../config/jwt.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export function requireProfessionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!isJwtConfigured() || !authHeader.startsWith('Bearer ')) {
    return ApiResponse.fail(res, 'Authentication required', 401);
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), jwtConfig.secret);
    if (!payload.professionalId) throw new Error('Not a professional token');
    req.professionalId = payload.professionalId;
    next();
  } catch {
    return ApiResponse.fail(res, 'Invalid or expired session — please log in again', 401);
  }
}

export default requireProfessionalAuth;
