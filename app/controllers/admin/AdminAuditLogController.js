/**
 * Admin Audit Log Controller — read-only, super_admin only (route-gated).
 */

import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminAuditLogController {
  async index(req, res, next) {
    try {
      const { data, meta } = await auditLogService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminAuditLogController();
