/**
 * Admin Design Controller.
 */

import adminDesignService from '../../services/admin/AdminDesignService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminDesignController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminDesignService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const design = await adminDesignService.detail(req.params.id);
      if (!design) return ApiResponse.notFound(res, 'Design not found');
      ApiResponse.ok(res, design);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminDesignService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'Design not found');
      await auditLogService.record(req, { action: 'design.delete', entity: 'design', entityId: req.params.id });
      ApiResponse.message(res, 'Design deleted');
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminDesignController();
