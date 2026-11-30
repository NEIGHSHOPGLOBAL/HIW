/**
 * Admin Gemini Usage Controller.
 */

import adminGeminiUsageService from '../../services/admin/AdminGeminiUsageService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

export class AdminGeminiUsageController {
  async show(req, res, next) {
    try {
      const usage = await adminGeminiUsageService.summary();
      ApiResponse.ok(res, usage);
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminGeminiUsageController();
