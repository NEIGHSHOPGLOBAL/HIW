/**
 * Admin Lead Controller.
 */

import adminLeadService from '../../services/admin/AdminLeadService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminLeadController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminLeadService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const lead = await adminLeadService.detail(req.params.id);
      if (!lead) return ApiResponse.notFound(res, 'Lead not found');
      ApiResponse.ok(res, lead);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const { status, professionalId } = req.body || {};
      let lead = null;
      if (status !== undefined) lead = await adminLeadService.updateStatus(req.params.id, status, req.adminId);
      if (professionalId !== undefined) lead = await adminLeadService.assign(req.params.id, professionalId);
      if (!lead) return ApiResponse.notFound(res, 'Lead not found');

      await auditLogService.record(req, {
        action: 'lead.update',
        entityType: 'lead',
        entityId: req.params.id,
        metadata: { status, professionalId },
      });
      ApiResponse.ok(res, { id: lead.id, status: lead.status, professionalId: lead.professionalId });
    } catch (err) {
      if (err.message?.startsWith('Invalid status')) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }
}

export default new AdminLeadController();
