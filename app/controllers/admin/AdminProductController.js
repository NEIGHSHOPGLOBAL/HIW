/**
 * Admin Product Controller.
 */

import adminProductService from '../../services/admin/AdminProductService.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminProductController {
  async index(req, res, next) {
    try {
      const { data, meta } = await adminProductService.list(req.query);
      ApiResponse.ok(res, data, meta);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const product = await adminProductService.detail(req.params.id);
      if (!product) return ApiResponse.notFound(res, 'Product not found');
      ApiResponse.ok(res, product);
    } catch (err) {
      next(err);
    }
  }

  async store(req, res, next) {
    try {
      const { category, name, price } = req.body || {};
      if (!category || !name || price === undefined) {
        return ApiResponse.validationError(res, 'Validation failed', [
          ...(!category ? [{ field: 'category', message: 'Category is required' }] : []),
          ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
          ...(price === undefined ? [{ field: 'price', message: 'Price is required' }] : []),
        ]);
      }
      const product = await adminProductService.create(req.body);
      await auditLogService.record(req, { action: 'product.create', entityType: 'product', entityId: product.id });
      ApiResponse.created(res, product);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const product = await adminProductService.update(req.params.id, req.body || {});
      if (!product) return ApiResponse.notFound(res, 'Product not found');
      await auditLogService.record(req, { action: 'product.update', entityType: 'product', entityId: req.params.id, metadata: req.body });
      ApiResponse.ok(res, product);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const deleted = await adminProductService.delete(req.params.id);
      if (!deleted) return ApiResponse.notFound(res, 'Product not found');
      await auditLogService.record(req, { action: 'product.delete', entityType: 'product', entityId: req.params.id });
      ApiResponse.message(res, 'Product deleted');
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminProductController();
