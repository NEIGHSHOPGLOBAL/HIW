/**
 * Stub endpoints for everything that depends on the Professional/Lead/Product/
 * FurnitureProduct schema, which is explicitly deferred to a later "Professional
 * Marketplace" / "Product Marketplace" phase of this project: professionals,
 * leads, products (+ furniture-products), ranking-config, listing-plans,
 * listing-plan-purchases, insight-sources, insights/*, affiliate-clicks.
 *
 * These return valid, well-shaped empty responses so the ported admin SPA
 * doesn't crash when a user clicks those nav items. When that phase starts,
 * replace the matching route in routes/admin-core.js with a real
 * controller/service/repository backed by actual models + migrations — nothing
 * here should survive past that point.
 */

import ApiResponse from '../../http/responses/ApiResponse.js';

const NOT_BUILT = 'Not available yet — Professional/Product Marketplace is not built in this phase';

export class AdminStubController {
  list(req, res) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.perPage, 10) || 25));
    ApiResponse.ok(res, [], { total: 0, page, perPage, totalPages: 1 });
  }

  detail(req, res) {
    ApiResponse.notFound(res, NOT_BUILT);
  }

  mutate(req, res) {
    ApiResponse.fail(res, NOT_BUILT, 501);
  }

  rankingConfig(req, res) {
    ApiResponse.ok(res, { weights: {}, note: NOT_BUILT });
  }
}

export default new AdminStubController();
