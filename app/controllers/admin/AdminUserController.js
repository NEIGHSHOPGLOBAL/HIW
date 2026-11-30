/**
 * Admin User Controller.
 */

import adminUserService from '../../services/admin/AdminUserService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminUserController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminUserService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const user = await adminUserService.detail(req.params.id);
      if (!user) return ApiResponse.notFound(res, 'User not found');
      ApiResponse.ok(res, user);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminUserService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'User not found');
      await auditLogService.record(req, { action: 'user.delete', entity: 'user', entityId: req.params.id });
      ApiResponse.message(res, 'User deleted');
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminUserController();
