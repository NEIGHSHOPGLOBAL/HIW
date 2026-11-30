/**
 * Admin Design Job Controller.
 */

import adminDesignJobService from '../../services/admin/AdminDesignJobService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminDesignJobController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminDesignJobService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const job = await adminDesignJobService.detail(req.params.id);
      if (!job) return ApiResponse.notFound(res, 'Design job not found');
      ApiResponse.ok(res, job);
    } catch (err) {
      next(err);
    }
  }

  async retry(req, res, next) {
    try {
      const result = await adminDesignJobService.retry(req.params.id);
      if (!result) return ApiResponse.notFound(res, 'Design job not found');
      await auditLogService.record(req, { action: 'design_job.retry', entity: 'design_job', entityId: req.params.id });
      ApiResponse.ok(res, result);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminDesignJobService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'Design job not found');
      await auditLogService.record(req, { action: 'design_job.delete', entity: 'design_job', entityId: req.params.id });
      ApiResponse.message(res, 'Design job deleted');
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminDesignJobController();
