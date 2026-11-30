/**
 * Professional Connection Service — a homeowner's enquiry history + saved
 * professionals (user.md §11).
 */

import leadService from './LeadService.js';
import savedProfessionalRepository from '../repositories/SavedProfessionalRepository.js';

export class ProfessionalConnectionService {
  async listMyEnquiries(userId) {
    return leadService.listForUser(userId);
  }

  async saveProfessional(userId, professionalId) {
    const existing = await savedProfessionalRepository.findOne(userId, professionalId);
    if (existing) return this.toDto(existing);
    const row = await savedProfessionalRepository.create({ user_id: userId, professional_id: professionalId });
    return this.toDto(row);
  }

  async unsaveProfessional(userId, professionalId) {
    return savedProfessionalRepository.delete(userId, professionalId);
  }

  async listSaved(userId) {
    const rows = await savedProfessionalRepository.findForUser(userId);
    return rows.map((r) => ({
      professionalId: r.professional_id,
      savedAt: r.created_at,
      professional: r.professional
        ? { id: r.professional.id, name: r.professional.name, companyName: r.professional.companyName, city: r.professional.city }
        : null,
    }));
  }

  toDto(row) {
    return { professionalId: row.professional_id, savedAt: row.created_at };
  }
}

export default new ProfessionalConnectionService();
