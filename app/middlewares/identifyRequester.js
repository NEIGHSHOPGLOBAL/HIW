/**
 * Resolves the caller's identity for AI Design Studio + Calculator endpoints.
 * JWT is optional: if a valid Bearer token is present, req.userId is set;
 * otherwise the caller is anonymous and must supply X-Session-Id / sessionId.
 */

import jwt from 'jsonwebtoken';
import { jwtConfig, isJwtConfigured } from '../../config/jwt.js';

export function identifyRequester(req, res, next) {
  req.sessionId = req.headers['x-session-id'] || req.query.sessionId || req.body?.sessionId || null;
  req.userId = null;

  const authHeader = req.headers.authorization || '';
  if (isJwtConfigured() && authHeader.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(authHeader.slice(7), jwtConfig.secret);
      req.userId = payload.userId ?? payload.id ?? null;
    } catch {
      // Invalid/expired token — fall back to anonymous sessionId flow.
    }
  }

  next();
}

export default identifyRequester;
