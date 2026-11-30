import ProfessionalCredential from '../models/ProfessionalCredential.js';

export class ProfessionalCredentialRepository {
  async findForProfessional(professionalId) {
    return ProfessionalCredential.findAll({ where: { professionalId }, order: [['created_at', 'ASC']] });
  }
  async findById(id) { return ProfessionalCredential.findByPk(id); }
  async create(data) { return ProfessionalCredential.create(data); }
  async update(id, data) {
    const item = await ProfessionalCredential.findByPk(id);
    if (!item) return null;
    await item.update(data);
    return item;
  }
  async delete(id) {
    const count = await ProfessionalCredential.destroy({ where: { id } });
    return count > 0;
  }
}

export default new ProfessionalCredentialRepository();
