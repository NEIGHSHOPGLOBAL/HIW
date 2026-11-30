/**
 * Design Job Controller — HTTP request/response only, delegates to DesignJobService.
 */

import designJobService, { ValidationFailedError } from '../services/DesignJobService.js';
import { InsufficientCreditsError } from '../services/CreditService.js';
import validateDesignJobStore from '../http/requests/DesignJobStoreRequest.js';
import validateRegenerateDesign from '../http/requests/RegenerateDesignRequest.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class DesignJobController {
  async store(req, res, next) {
    try {
      const errors = validateDesignJobStore(req);
      if (errors.length) {
        return ApiResponse.validationError(res, 'Validation failed', errors);
      }

      const job = await designJobService.createJob(req.body, {
        sessionId: req.sessionId,
        userId: req.userId,
      });
      ApiResponse.created(res, job);
    } catch (err) {
      if (err instanceof ValidationFailedError) {
        return ApiResponse.validationError(res, 'Validation failed', err.errors);
      }
      if (err instanceof InsufficientCreditsError) {
        return res.status(402).json({
          success: false,
          message: err.message,
          error: { code: 'INSUFFICIENT_CREDITS', required: err.required, available: err.available },
        });
      }
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const result = await designJobService.getJob(req.params.jobId, {
        sessionId: req.sessionId,
        userId: req.userId,
      });
      if (result.notFound) return ApiResponse.notFound(res, 'Design job not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design job');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async listMine(req, res, next) {
    try {
      ApiResponse.ok(res, await designJobService.listForUser(req.userId));
    } catch (err) {
      next(err);
    }
  }

  async showDesign(req, res, next) {
    try {
      const result = await designJobService.getDesign(req.params.designId, {
        sessionId: req.sessionId,
        userId: req.userId,
      });
      if (result.notFound) return ApiResponse.notFound(res, 'Design not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async renameDesign(req, res, next) {
    try {
      const title = String(req.body?.title || '').trim();
      if (!title) return ApiResponse.validationError(res, 'Validation failed', [{ field: 'title', message: 'Title is required' }]);
      const result = await designJobService.renameDesign(req.params.designId, req.userId, title);
      if (result.notFound) return ApiResponse.notFound(res, 'Design not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async favouriteDesign(req, res, next) {
    try {
      const result = await designJobService.toggleFavourite(req.params.designId, req.userId);
      if (result.notFound) return ApiResponse.notFound(res, 'Design not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async deleteDesign(req, res, next) {
    try {
      const result = await designJobService.deleteDesign(req.params.designId, req.userId);
      if (result.notFound) return ApiResponse.notFound(res, 'Design not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design');
      ApiResponse.message(res, 'Design deleted');
    } catch (err) {
      next(err);
    }
  }

  async regenerateDesign(req, res, next) {
    try {
      const errors = validateRegenerateDesign(req);
      if (errors.length) return ApiResponse.validationError(res, 'Validation failed', errors);

      const result = await designJobService.regenerateDesign(
        req.params.jobId,
        req.params.designId,
        { styleId: req.body.styleId, preferences: req.body.preferences },
        { sessionId: req.sessionId, userId: req.userId }
      );
      if (result.notFound) return ApiResponse.notFound(res, 'Design job or design not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this design job');
      ApiResponse.created(res, result.dto);
    } catch (err) {
      if (err instanceof ValidationFailedError) {
        return ApiResponse.validationError(res, 'Validation failed', err.errors);
      }
      next(err);
    }
  }
}

export default new DesignJobController();
