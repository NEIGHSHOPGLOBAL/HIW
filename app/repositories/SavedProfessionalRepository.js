import { SavedProfessional, Professional } from '../models/index.js';

export class SavedProfessionalRepository {
  async create(data) {
    return SavedProfessional.create(data);
  }

  async findOne(userId, professionalId) {
    return SavedProfessional.findOne({ where: { user_id: userId, professional_id: professionalId } });
  }

  async delete(userId, professionalId) {
    const row = await this.findOne(userId, professionalId);
    if (!row) return false;
    await row.destroy();
    return true;
  }

  async findForUser(userId) {
    return SavedProfessional.findAll({
      where: { user_id: userId },
      include: [{ model: Professional, as: 'professional' }],
      order: [['created_at', 'DESC']],
    });
  }
}

export default new SavedProfessionalRepository();
