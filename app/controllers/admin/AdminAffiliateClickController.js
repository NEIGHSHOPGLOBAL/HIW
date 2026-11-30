/**
 * Admin Affiliate Click Controller — which leads (design jobs/sessions)
 * clicked through to which products, and manual conversion status
 * (automated checking isn't possible — see migration 20261024000006).
 */

import { AffiliateClick } from '../../models/index.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

const CONVERSION_STATUSES = ['unknown', 'pending', 'converted', 'not_converted'];

export class AdminAffiliateClickController {
  async index(req, res, next) {
    try {
      const where = {};
      if (req.query.designJobId) where.designJobId = req.query.designJobId;
      if (req.query.conversionStatus) where.conversionStatus = req.query.conversionStatus;

      const clicks = await AffiliateClick.findAll({
        where,
        order: [['id', 'DESC']],
        limit: 200,
        include: [
          { association: 'product', attributes: ['id', 'name', 'imageUrl', 'price', 'merchant', 'productUrl'] },
          { association: 'designJob', attributes: ['id', 'session_id', 'status'] },
        ],
      });
      ApiResponse.ok(res, clicks);
    } catch (err) {
      next(err);
    }
  }

  async updateConversion(req, res, next) {
    try {
      const click = await AffiliateClick.findByPk(req.params.id);
      if (!click) return ApiResponse.notFound(res, 'Click not found');
      const { status, notes } = req.body || {};
      if (status && !CONVERSION_STATUSES.includes(status)) {
        return ApiResponse.validationError(res, `status must be one of: ${CONVERSION_STATUSES.join(', ')}`);
      }
      if (status) click.conversionStatus = status;
      if (notes !== undefined) click.conversionNotes = notes;
      click.conversionCheckedAt = new Date();
      await click.save();
      await auditLogService.record(req, { action: 'affiliate_click.conversion_update', entityType: 'affiliate_click', entityId: click.id, metadata: { status, notes } });
      ApiResponse.ok(res, click);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminAffiliateClickController();
