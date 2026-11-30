/**
 * Admin Lead Service.
 */

import adminLeadRepository from '../../repositories/admin/AdminLeadRepository.js';
import leadRepository from '../../repositories/LeadRepository.js';
import { buildMeta } from '../../support/adminQuery.js';
import { LEAD_STATUSES } from '../../support/enums.js';

export class AdminLeadService {
  async list(query) {
    const { rows, count, pagination } = await adminLeadRepository.findAndCountAll(query);
    return { data: rows.map((l) => this.toListDto(l)), meta: buildMeta(pagination, count) };
  }

  async detail(id) {
    const lead = await adminLeadRepository.findById(id);
    return lead ? this.toDetailDto(lead) : null;
  }

  async updateStatus(id, status, adminId) {
    if (!LEAD_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
    return leadRepository.updateStatus(id, status, { changedByAdminId: adminId });
  }

  async assign(id, professionalId) {
    return adminLeadRepository.assign(id, professionalId);
  }

  toListDto(l) {
    return {
      id: l.id,
      name: l.name,
      email: l.email,
      source: l.source,
      status: l.status,
      professionalId: l.professionalId,
      professionalName: l.professional?.name || null,
      relatedDesignJobId: l.relatedDesignJobId,
      createdAt: l.created_at,
    };
  }

  toDetailDto(l) {
    return {
      id: l.id,
      name: l.name,
      email: l.email,
      phone: l.phone,
      message: l.message,
      source: l.source,
      status: l.status,
      relatedDesignJobId: l.relatedDesignJobId,
      professional: l.professional ? { id: l.professional.id, name: l.professional.name, companyName: l.professional.companyName } : null,
      createdAt: l.created_at,
    };
  }
}

export default new AdminLeadService();
