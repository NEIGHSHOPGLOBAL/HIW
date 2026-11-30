import ProfessionalVerification from '../models/ProfessionalVerification.js';

export class ProfessionalVerificationRepository {
  async findForProfessional(professionalId) {
    return ProfessionalVerification.findOne({ where: { professionalId } });
  }
  async upsert(professionalId, data) {
    const existing = await this.findForProfessional(professionalId);
    if (existing) {
      await existing.update(data);
      return existing;
    }
    return ProfessionalVerification.create({ professionalId, ...data });
  }
}

export default new ProfessionalVerificationRepository();
