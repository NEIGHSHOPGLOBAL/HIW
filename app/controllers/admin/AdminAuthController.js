/**
 * Admin Auth Controller — HTTP request/response only, delegates to AdminAuthService.
 * Ported frontend calls POST /login (not /auth/login) and GET /me.
 */

import adminAuthService, { InvalidCredentialsError } from '../../services/admin/AdminAuthService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminAuthController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return ApiResponse.validationError(res, 'Validation failed', [
          { field: 'email', message: 'Email and password are required' },
        ]);
      }

      const result = await adminAuthService.login(email, password);
      ApiResponse.ok(res, result);
    } catch (err) {
      if (err instanceof InvalidCredentialsError) {
        return ApiResponse.fail(res, 'Invalid email or password', 401);
      }
      next(err);
    }
  }

  async me(req, res, next) {
    try {
      const admin = await adminAuthService.me(req.adminId);
      if (!admin) return ApiResponse.notFound(res, 'Admin not found');
      ApiResponse.ok(res, admin);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminAuthController();
