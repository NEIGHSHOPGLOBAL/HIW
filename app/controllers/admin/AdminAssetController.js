/**
 * Admin Asset Controller.
 */

import adminAssetService from '../../services/admin/AdminAssetService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminAssetController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminAssetService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminAssetService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'Asset not found');
      await auditLogService.record(req, { action: 'asset.delete', entity: 'asset', entityId: req.params.id });
      ApiResponse.message(res, 'Asset deleted');
    } catch (err) {
      next(err);
    }
  }

  async cleanupOrphaned(req, res, next) {
    try {
      const days = parseInt(req.body?.olderThanDays, 10) || 30;
      const result = await adminAssetService.cleanupOrphaned(days);
      await auditLogService.record(req, { action: 'asset.cleanup_orphaned', entity: 'asset', entityId: 'bulk', metadata: result });
      ApiResponse.ok(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminAssetController();
