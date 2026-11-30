/**
 * Admin Credit Package Controller — create/edit/activate/reorder the credit
 * package catalogue (user.md §8), mirrors AdminListingPlanController.js.
 */

import creditPackageService from '../../services/CreditPackageService.js';
import { CreditPayment, User, CreditPackage } from '../../models/index.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminCreditPackageController {
  async index(req, res, next) {
    try {
      ApiResponse.ok(res, await creditPackageService.listAll());
    } catch (err) {
      next(err);
    }
  }

  async store(req, res, next) {
    try {
      const { name, credits, priceInr } = req.body || {};
      if (!name || !credits || priceInr === undefined) {
        return ApiResponse.validationError(res, 'Validation failed', [
          ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
          ...(!credits ? [{ field: 'credits', message: 'Credits is required' }] : []),
          ...(priceInr === undefined ? [{ field: 'priceInr', message: 'Price is required' }] : []),
        ]);
      }
      const pkg = await creditPackageService.create(req.body);
      await auditLogService.record(req, { action: 'credit_package.create', entityType: 'credit_package', entityId: pkg.id });
      ApiResponse.created(res, pkg);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const pkg = await creditPackageService.update(req.params.id, req.body || {});
      if (!pkg) return ApiResponse.notFound(res, 'Package not found');
      await auditLogService.record(req, { action: 'credit_package.update', entityType: 'credit_package', entityId: req.params.id, metadata: req.body });
      ApiResponse.ok(res, pkg);
    } catch (err) {
      next(err);
    }
  }

  async purchases(req, res, next) {
    try {
      const rows = await CreditPayment.findAll({
        where: { status: 'success' },
        include: [
          { model: User, as: 'user', attributes: ['id', 'name', 'phone'] },
          { model: CreditPackage, as: 'package', attributes: ['id', 'name'] },
        ],
        order: [['created_at', 'DESC']],
        limit: 100,
      });
      ApiResponse.ok(res, rows.map((r) => ({
        orderId: r.order_id,
        user: r.user ? { id: r.user.id, name: r.user.name, phone: r.user.phone } : null,
        package: r.package ? { id: r.package.id, name: r.package.name } : null,
        amount: r.amount,
        status: r.status,
        mockPaymentId: r.mock_payment_id,
        createdAt: r.created_at,
        completedAt: r.completed_at,
      })));
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminCreditPackageController();
