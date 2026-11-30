/**
 * Admin Professional Service.
 */

import adminProfessionalRepository from '../../repositories/admin/AdminProfessionalRepository.js';
import auditLogService from '../AuditLogService.js';
import verificationService from '../ProfessionalVerificationService.js';
import portfolioService from '../ProfessionalPortfolioService.js';
import credentialService from '../ProfessionalCredentialService.js';
import { buildMeta } from '../../support/adminQuery.js';

const VALID_STATUSES = ['pending', 'approved', 'rejected', 'suspended'];
const VALID_PLANS = ['free', 'pro', 'premium'];

export class AdminProfessionalService {
  async list(query) {
    const { rows, count, pagination, leadCountMap } = await adminProfessionalRepository.findAndCountAll(query);
    return {
      data: rows.map((p) => this.toListDto(p, leadCountMap[p.id] || 0)),
      meta: buildMeta(pagination, count),
    };
  }

  async detail(id) {
    const pro = await adminProfessionalRepository.findById(id);
    if (!pro) return null;
    const [auditTrail, verification, portfolio, credentials] = await Promise.all([
      auditLogService.forEntity('professional', id),
      verificationService.getStatus(id),
      portfolioService.list(id),
      credentialService.list(id),
    ]);
    return this.toDetailDto(pro, auditTrail, { verification, portfolio, credentials });
  }

  async reviewVerification(id, status, adminId) {
    return verificationService.manualReview(id, { status, adminId });
  }

  async updateStatus(id, status) {
    if (!VALID_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
    return adminProfessionalRepository.updateStatus(id, status);
  }

  async updatePlan(id, planTier) {
    if (!VALID_PLANS.includes(planTier)) throw new Error(`Invalid plan: ${planTier}`);
    return adminProfessionalRepository.updatePlan(id, planTier);
  }

  async delete(id) {
    return adminProfessionalRepository.delete(id);
  }

  toListDto(p, leadCount) {
    return {
      id: p.id,
      name: p.name,
      email: p.email,
      companyName: p.companyName,
      specialization: p.specialization,
      city: p.city,
      status: p.status,
      planTier: p.planTier,
      leadCount,
      createdAt: p.created_at,
    };
  }

  toDetailDto(p, auditTrail, extra = {}) {
    return {
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      companyName: p.companyName,
      specialization: p.specialization,
      categories: p.categories || [],
      city: p.city,
      state: p.state,
      serviceAreas: p.serviceAreas || [],
      portfolioUrl: p.portfolioUrl,
      website: p.website,
      linkedinUrl: p.linkedinUrl,
      yearsExperience: p.yearsExperience,
      bio: p.bio,
      businessDescription: p.businessDescription,
      status: p.status,
      planTier: p.planTier,
      createdAt: p.created_at,
      leads: (p.leads || []).map((l) => ({
        id: l.id,
        name: l.name,
        email: l.email,
        source: l.source,
        status: l.status,
        createdAt: l.created_at,
      })),
      auditTrail,
      ...extra,
    };
  }
}

export default new AdminProfessionalService();
