/**
 * Quick Estimate Controller — HTTP request/response only for the public,
 * stateless 5-question estimator. Delegates to QuickEstimateService.
 */

import quickEstimateService from '../services/QuickEstimateService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class QuickEstimateController {
  async estimate(req, res, next) {
    try {
      const payload = { ...req.query, ...req.body };
      const result = await quickEstimateService.estimate(payload);
      ApiResponse.ok(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export default new QuickEstimateController();
