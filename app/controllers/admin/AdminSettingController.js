/**
 * Admin Setting Controller.
 */

import adminSettingService from '../../services/admin/AdminSettingService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminSettingController {
  async show(req, res, next) {
    try {
      const settings = await adminSettingService.get();
      ApiResponse.ok(res, settings);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const settings = await adminSettingService.update(req.body || {});
      await auditLogService.record(req, { action: 'settings.update', entity: 'settings', entityId: '1', metadata: req.body });
      ApiResponse.ok(res, settings);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminSettingController();
