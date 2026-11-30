/**
 * Professional Controller — HTTP request/response only, delegates to services.
 * Covers account, profile, portfolio, credentials, verification, plans, and
 * lead self-service for the Partner Segment (see partner.md).
 */

import professionalService, { AuthError, EmailExistsError } from '../services/ProfessionalService.js';
import leadService, { ForbiddenLeadAccessError } from '../services/LeadService.js';
import portfolioService from '../services/ProfessionalPortfolioService.js';
import credentialService from '../services/ProfessionalCredentialService.js';
import verificationService from '../services/ProfessionalVerificationService.js';
import planService, { PlanNotFoundError } from '../services/ProfessionalPlanService.js';
import { validateProfessionalApply, validateProfessionalLogin } from '../http/requests/ProfessionalRequest.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class ProfessionalController {
  async apply(req, res, next) {
    try {
      const errors = validateProfessionalApply(req);
      if (errors.length) return ApiResponse.validationError(res, 'Validation failed', errors);

      const professional = await professionalService.apply(req.body);
      ApiResponse.created(res, professional);
    } catch (err) {
      if (err instanceof EmailExistsError) {
        return ApiResponse.validationError(res, err.message, [{ field: 'email', message: err.message, code: 'EMAIL_EXISTS' }]);
      }
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const errors = validateProfessionalLogin(req);
      if (errors.length) return ApiResponse.validationError(res, 'Validation failed', errors);

      const { token, professional } = await professionalService.login(req.body.email, req.body.password);
      ApiResponse.ok(res, { token, professional });
    } catch (err) {
      if (err instanceof AuthError) {
        return ApiResponse.fail(res, err.message, 401);
      }
      next(err);
    }
  }

  async me(req, res, next) {
    try {
      const professional = await professionalService.getById(req.professionalId);
      if (!professional) return ApiResponse.notFound(res, 'Professional not found');
      ApiResponse.ok(res, professional);
    } catch (err) {
      next(err);
    }
  }

  async updateMe(req, res, next) {
    try {
      const professional = await professionalService.updateProfile(req.professionalId, req.body || {});
      if (!professional) return ApiResponse.notFound(res, 'Professional not found');
      ApiResponse.ok(res, professional);
    } catch (err) {
      next(err);
    }
  }

  async myLeads(req, res, next) {
    try {
      const leads = await leadService.listForProfessional(req.professionalId);
      ApiResponse.ok(res, leads);
    } catch (err) {
      next(err);
    }
  }

  async myLeadNotes(req, res, next) {
    try {
      const notes = await leadService.listNotes(req.params.leadId, req.professionalId);
      if (!notes) return ApiResponse.notFound(res, 'Lead not found');
      ApiResponse.ok(res, notes);
    } catch (err) {
      if (err instanceof ForbiddenLeadAccessError) return ApiResponse.forbidden(res, err.message);
      next(err);
    }
  }

  async addMyLeadNote(req, res, next) {
    try {
      const note = await leadService.addNote(req.params.leadId, req.professionalId, req.body || {});
      if (!note) return ApiResponse.notFound(res, 'Lead not found');
      ApiResponse.created(res, note);
    } catch (err) {
      if (err instanceof ForbiddenLeadAccessError) return ApiResponse.forbidden(res, err.message);
      if (/required|too long|invalid/i.test(err.message || '')) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }

  async deleteMyLeadNote(req, res, next) {
    try {
      const deleted = await leadService.deleteNote(req.params.leadId, req.params.noteId, req.professionalId);
      if (!deleted) return ApiResponse.notFound(res, 'Note not found');
      ApiResponse.message(res, 'Note deleted');
    } catch (err) {
      if (err instanceof ForbiddenLeadAccessError) return ApiResponse.forbidden(res, err.message);
      next(err);
    }
  }

  async updateMyLeadStatus(req, res, next) {
    try {
      const lead = await leadService.updateStatusAsProfessional(req.params.leadId, req.professionalId, req.body?.status);
      if (!lead) return ApiResponse.notFound(res, 'Lead not found');
      ApiResponse.ok(res, lead);
    } catch (err) {
      if (err instanceof ForbiddenLeadAccessError) return ApiResponse.forbidden(res, err.message);
      if (err.message?.startsWith('Invalid status')) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }

  async directory(req, res, next) {
    try {
      const professionals = await professionalService.listDirectory(req.query);
      ApiResponse.ok(res, professionals);
    } catch (err) {
      next(err);
    }
  }

  async show(req, res, next) {
    try {
      const professional = await professionalService.getById(req.params.id);
      if (!professional) return ApiResponse.notFound(res, 'Professional not found');
      const verification = await verificationService.getStatus(req.params.id);
      const portfolio = await portfolioService.list(req.params.id);
      const credentials = await credentialService.list(req.params.id);
      ApiResponse.ok(res, { ...professional, verification, portfolio, credentials });
    } catch (err) {
      next(err);
    }
  }

  // --- Portfolio ---
  async portfolioIndex(req, res, next) {
    try { ApiResponse.ok(res, await portfolioService.list(req.professionalId)); } catch (err) { next(err); }
  }
  async portfolioStore(req, res, next) {
    try {
      if (!req.body?.title) return ApiResponse.validationError(res, 'Validation failed', [{ field: 'title', message: 'Title is required' }]);
      ApiResponse.created(res, await portfolioService.create(req.professionalId, req.body));
    } catch (err) { next(err); }
  }
  async portfolioUpdate(req, res, next) {
    try {
      const item = await portfolioService.update(req.professionalId, req.params.itemId, req.body || {});
      if (!item) return ApiResponse.notFound(res, 'Portfolio item not found');
      ApiResponse.ok(res, item);
    } catch (err) { next(err); }
  }
  async portfolioDestroy(req, res, next) {
    try {
      const deleted = await portfolioService.delete(req.professionalId, req.params.itemId);
      if (!deleted) return ApiResponse.notFound(res, 'Portfolio item not found');
      ApiResponse.message(res, 'Portfolio item deleted');
    } catch (err) { next(err); }
  }

  // --- Credentials ---
  async credentialsIndex(req, res, next) {
    try { ApiResponse.ok(res, await credentialService.list(req.professionalId)); } catch (err) { next(err); }
  }
  async credentialsStore(req, res, next) {
    try {
      if (!req.body?.title) return ApiResponse.validationError(res, 'Validation failed', [{ field: 'title', message: 'Title is required' }]);
      ApiResponse.created(res, await credentialService.create(req.professionalId, req.body));
    } catch (err) { next(err); }
  }
  async credentialsUpdate(req, res, next) {
    try {
      const item = await credentialService.update(req.professionalId, req.params.credentialId, req.body || {});
      if (!item) return ApiResponse.notFound(res, 'Credential not found');
      ApiResponse.ok(res, item);
    } catch (err) { next(err); }
  }
  async credentialsDestroy(req, res, next) {
    try {
      const deleted = await credentialService.delete(req.professionalId, req.params.credentialId);
      if (!deleted) return ApiResponse.notFound(res, 'Credential not found');
      ApiResponse.message(res, 'Credential deleted');
    } catch (err) { next(err); }
  }

  // --- Verification ---
  async verificationStatus(req, res, next) {
    try { ApiResponse.ok(res, await verificationService.getStatus(req.professionalId)); } catch (err) { next(err); }
  }
  async verificationSubmit(req, res, next) {
    try {
      const result = await verificationService.submit(req.professionalId);
      if (!result) return ApiResponse.notFound(res, 'Professional not found');
      ApiResponse.ok(res, result);
    } catch (err) { next(err); }
  }

  // --- Plans / mock paywall ---
  async plans(req, res, next) {
    try { ApiResponse.ok(res, await planService.listPlans()); } catch (err) { next(err); }
  }
  async checkout(req, res, next) {
    try {
      if (!req.body?.planKey) return ApiResponse.validationError(res, 'Validation failed', [{ field: 'planKey', message: 'planKey is required' }]);
      const result = await planService.checkout(req.professionalId, req.body.planKey);
      ApiResponse.ok(res, result);
    } catch (err) {
      if (err instanceof PlanNotFoundError) return ApiResponse.fail(res, err.message, 404);
      next(err);
    }
  }
  async purchaseHistory(req, res, next) {
    try { ApiResponse.ok(res, await planService.purchaseHistory(req.professionalId)); } catch (err) { next(err); }
  }
}

export default new ProfessionalController();
