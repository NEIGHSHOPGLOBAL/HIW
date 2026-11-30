/**
 * Calc Project Controller — HTTP request/response only, delegates to CalcProjectService.
 */

import calcProjectService, { ValidationFailedError } from '../services/CalcProjectService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

function requester(req) {
  return { sessionId: req.sessionId, userId: req.userId };
}

export class CalcProjectController {
  async index(req, res, next) {
    try {
      const projects = await calcProjectService.listProjects(requester(req));
      ApiResponse.ok(res, projects);
    } catch (err) {
      next(err);
    }
  }

  async store(req, res, next) {
    try {
      const project = await calcProjectService.createProject(req.body, requester(req));
      ApiResponse.created(res, project);
    } catch (err) {
      if (err instanceof ValidationFailedError) {
        return ApiResponse.validationError(res, 'Validation failed', err.errors);
      }
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const result = await calcProjectService.getProject(req.params.id, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const result = await calcProjectService.updateProject(req.params.id, req.body, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async destroy(req, res, next) {
    try {
      const result = await calcProjectService.deleteProject(req.params.id, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.message(res, 'Project deleted');
    } catch (err) {
      next(err);
    }
  }

  async setRooms(req, res, next) {
    try {
      const result = await calcProjectService.setRooms(req.params.id, req.body?.rooms ?? req.body, requester(req));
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

  async getBoq(req, res, next) {
    try {
      const result = await calcProjectService.getBoq(req.params.id, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async generateQuotation(req, res, next) {
    try {
      const result = await calcProjectService.generateQuotation(req.params.id, req.body || {}, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.created(res, result.dto);
    } catch (err) {
      next(err);
    }
  }

  async getDashboard(req, res, next) {
    try {
      const result = await calcProjectService.getDashboard(req.params.id, requester(req));
      if (result.notFound) return ApiResponse.notFound(res, 'Project not found');
      if (result.forbidden) return ApiResponse.forbidden(res, 'You do not have access to this project');
      ApiResponse.ok(res, result.dto);
    } catch (err) {
      next(err);
    }
  }
}

export default new CalcProjectController();
