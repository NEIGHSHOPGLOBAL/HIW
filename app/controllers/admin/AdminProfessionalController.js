/**
 * Admin Professional Controller.
 */

import adminProfessionalService from '../../services/admin/AdminProfessionalService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminProfessionalController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminProfessionalService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const pro = await adminProfessionalService.detail(req.params.id);
      if (!pro) return ApiResponse.notFound(res, 'Professional not found');
      ApiResponse.ok(res, pro);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body || {};
      const pro = await adminProfessionalService.updateStatus(req.params.id, status);
      if (!pro) return ApiResponse.notFound(res, 'Professional not found');
      await auditLogService.record(req, {
        action: 'professional.status_change',
        entityType: 'professional',
        entityId: req.params.id,
        metadata: { status, reason: req.body?.reason || null },
      });
      ApiResponse.ok(res, { id: pro.id, status: pro.status });
    } catch (err) {
      if (err.message?.startsWith('Invalid status')) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }

  async updatePlan(req, res, next) {
    try {
      const { planTier } = req.body || {};
      const pro = await adminProfessionalService.updatePlan(req.params.id, planTier);
      if (!pro) return ApiResponse.notFound(res, 'Professional not found');
      await auditLogService.record(req, { action: 'professional.plan_change', entityType: 'professional', entityId: req.params.id, metadata: { planTier } });
      ApiResponse.ok(res, { id: pro.id, planTier: pro.planTier });
    } catch (err) {
      if (err.message?.startsWith('Invalid plan')) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }

  async reviewVerification(req, res, next) {
    try {
      const { status } = req.body || {};
      const verification = await adminProfessionalService.reviewVerification(req.params.id, status, req.adminId);
      await auditLogService.record(req, { action: 'professional.verification_review', entityType: 'professional', entityId: req.params.id, metadata: { status } });
      ApiResponse.ok(res, verification);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminProfessionalService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'Professional not found');
      await auditLogService.record(req, { action: 'professional.delete', entityType: 'professional', entityId: req.params.id });
      ApiResponse.message(res, 'Professional deleted');
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminProfessionalController();
