/**
 * Calc Tool Controller — HTTP request/response only for the generic
 * PUT /projects/:id/tools/:tool endpoint (Tools 02-08, 11-14, and the
 * BOQ manual-lines special case). Delegates to CalcProjectService.
 */

import calcProjectService, { ValidationFailedError } from '../services/CalcProjectService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class CalcToolController {
  async setToolInputs(req, res, next) {
    try {
      const result = await calcProjectService.setToolInputs(
        req.params.id,
        req.params.tool,
        req.body?.inputs ?? req.body,
        { sessionId: req.sessionId, userId: req.userId }
      );
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      if (err instanceof ValidationFailedError) {
        return ApiResponse.validationError(res, 'Validation failed', err.errors);
      }
      next(err);
    }
  }
}

export default new CalcToolController();
