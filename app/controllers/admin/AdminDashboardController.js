/**
 * Admin Dashboard Controller — GET /api/admin/dashboard/summary.
 */

import adminDashboardService from '../../services/admin/AdminDashboardService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminDashboardController {
  async summary(req, res, next) {
    try {
      const data = await adminDashboardService.summary();
      ApiResponse.ok(res, data);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminDashboardController();
