/**
 * Admin Listing Plan Controller — manage the catalog powering the mock
 * paywall (partner.md §10), and oversee purchase history (today all
 * `gateway:'mock'`; ready to show real gateway rows unchanged later).
 */

import planRepository from '../../repositories/ProfessionalListingPlanRepository.js';
import ProfessionalPlanPurchase from '../../models/ProfessionalPlanPurchase.js';
import Professional from '../../models/Professional.js';
import ProfessionalListingPlan from '../../models/ProfessionalListingPlan.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

function toDto(p) {
  return { id: p.id, key: p.key, name: p.name, priceInr: p.priceInr, billingPeriod: p.billingPeriod, features: p.features || [], isActive: p.isActive, createdAt: p.created_at };
}

export class AdminListingPlanController {
  async index(req, res, next) {
    try { ApiResponse.ok(res, (await planRepository.findAll()).map(toDto)); } catch (err) { next(err); }
  }

  async store(req, res, next) {
    try {
      const { key, name, priceInr } = req.body || {};
      if (!key || !name || priceInr === undefined) {
        return ApiResponse.validationError(res, 'Validation failed', [
          ...(!key ? [{ field: 'key', message: 'Key is required' }] : []),
          ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
          ...(priceInr === undefined ? [{ field: 'priceInr', message: 'Price is required' }] : []),
        ]);
      }
      const plan = await planRepository.create({
        key, name, priceInr: Number(priceInr), billingPeriod: req.body.billingPeriod || 'month',
        features: req.body.features || [], isActive: req.body.isActive ?? true,
      });
      await auditLogService.record(req, { action: 'listing_plan.create', entityType: 'listing_plan', entityId: plan.id });
      ApiResponse.created(res, toDto(plan));
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const plan = await planRepository.update(req.params.id, req.body || {});
      if (!plan) return ApiResponse.notFound(res, 'Plan not found');
      await auditLogService.record(req, { action: 'listing_plan.update', entityType: 'listing_plan', entityId: req.params.id, metadata: req.body });
      ApiResponse.ok(res, toDto(plan));
    } catch (err) { next(err); }
  }

  async purchases(req, res, next) {
    try {
      const rows = await ProfessionalPlanPurchase.findAll({
        include: [
          { model: Professional, as: 'professional', attributes: ['id', 'name', 'email'] },
          { model: ProfessionalListingPlan, as: 'plan', attributes: ['id', 'name', 'key'] },
        ],
        order: [['created_at', 'DESC']],
        limit: 100,
      });
      ApiResponse.ok(res, rows.map((r) => ({
        id: r.id,
        professional: r.professional ? { id: r.professional.id, name: r.professional.name, email: r.professional.email } : null,
        plan: r.plan ? { id: r.plan.id, name: r.plan.name, key: r.plan.key } : null,
        amountInr: r.amountInr,
        gateway: r.gateway,
        gatewayRef: r.gatewayRef,
        status: r.status,
        createdAt: r.created_at,
      })));
    } catch (err) { next(err); }
  }
}

export default new AdminListingPlanController();
