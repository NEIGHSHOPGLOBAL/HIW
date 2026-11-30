/**
 * Connection Controller — professional enquiry history + saved professionals
 * for the authenticated homeowner (user.md §11).
 */

import connectionService from '../services/ProfessionalConnectionService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class ConnectionController {
  async myEnquiries(req, res, next) {
    try {
      ApiResponse.ok(res, await connectionService.listMyEnquiries(req.userId));
    } catch (err) {
      next(err);
    }
  }

  async savedProfessionals(req, res, next) {
    try {
      ApiResponse.ok(res, await connectionService.listSaved(req.userId));
    } catch (err) {
      next(err);
    }
  }

  async save(req, res, next) {
    try {
      const dto = await connectionService.saveProfessional(req.userId, req.params.id);
      ApiResponse.created(res, dto);
    } catch (err) {
      next(err);
    }
  }

  async unsave(req, res, next) {
    try {
      await connectionService.unsaveProfessional(req.userId, req.params.id);
      ApiResponse.message(res, 'Removed from saved professionals');
    } catch (err) {
      next(err);
    }
  }
}

export default new ConnectionController();
