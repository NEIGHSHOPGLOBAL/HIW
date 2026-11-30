/**
 * Lead Controller — HTTP request/response only, delegates to LeadService.
 */

import leadService from '../services/LeadService.js';
import { validateStudioOptIn, validateProfileInquiry } from '../http/requests/LeadRequest.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class LeadController {
  async connect(req, res, next) {
    try {
      const errors = validateStudioOptIn(req);
      if (errors.length) return ApiResponse.validationError(res, 'Validation failed', errors);

      const lead = await leadService.createStudioOptIn(req.body, { userId: req.userId });
      ApiResponse.created(res, lead);
    } catch (err) {
      next(err);
    }
  }

  async profileInquiry(req, res, next) {
    try {
      const errors = validateProfileInquiry(req);
      if (errors.length) return ApiResponse.validationError(res, 'Validation failed', errors);

      const lead = await leadService.createProfileInquiry(req.body, { userId: req.userId });
      ApiResponse.created(res, lead);
    } catch (err) {
      next(err);
    }
  }
}

export default new LeadController();
