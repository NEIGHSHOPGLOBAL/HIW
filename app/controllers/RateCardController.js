/**
 * Rate Card Controller — HTTP request/response only, delegates to RateCardService.
 * Used by both the public calc router (GET /rate-cards/default) and the
 * admin-only router (routes/admin-calc.js) for rate-card CRUD/publish/diff.
 */

import rateCardService from '../services/RateCardService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class RateCardController {
  async index(req, res, next) {
    try {
      const cards = await rateCardService.list();
      ApiResponse.ok(res, cards);
    } catch (err) {
      next(err);
    }
  }

  async store(req, res, next) {
    try {
      if (!req.body?.city || !req.body?.name) {
        return ApiResponse.validationError(res, 'Validation failed', [
          { field: 'city', message: 'city and name are required' },
        ]);
      }
      const card = await rateCardService.create(req.body);
      ApiResponse.created(res, card);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const card = await rateCardService.getById(req.params.id);
      if (!card) return ApiResponse.notFound(res, 'Rate card not found');
      ApiResponse.ok(res, card);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const card = await rateCardService.update(req.params.id, req.body);
      if (!card) return ApiResponse.notFound(res, 'Rate card not found');
      ApiResponse.ok(res, card);
    } catch (err) {
      next(err);
    }
  }

  async publish(req, res, next) {
    try {
      const card = await rateCardService.publish(req.params.id);
      if (!card) return ApiResponse.notFound(res, 'Rate card not found');
      ApiResponse.ok(res, card);
    } catch (err) {
      next(err);
    }
  }

  async diff(req, res, next) {
    try {
      const diff = await rateCardService.diffAgainstPrevious(req.params.id);
      if (!diff) return ApiResponse.notFound(res, 'Rate card not found');
      ApiResponse.ok(res, diff);
    } catch (err) {
      next(err);
    }
  }

  /** Public: GET /api/calc/rate-cards/default?city=Bangalore */
  async getDefault(req, res, next) {
    try {
      if (!req.query.city) {
        return ApiResponse.validationError(res, 'Validation failed', [{ field: 'city', message: 'city is required' }]);
      }
      const card = await rateCardService.getDefaultForCity(req.query.city);
      if (!card) return ApiResponse.notFound(res, `No published rate card for city: ${req.query.city}`);
      ApiResponse.ok(res, card);
    } catch (err) {
      next(err);
    }
  }
}

export default new RateCardController();
