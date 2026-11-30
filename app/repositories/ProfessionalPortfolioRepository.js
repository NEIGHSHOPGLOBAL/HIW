import ProfessionalPortfolioItem from '../models/ProfessionalPortfolioItem.js';

export class ProfessionalPortfolioRepository {
  async findForProfessional(professionalId) {
    return ProfessionalPortfolioItem.findAll({ where: { professionalId }, order: [['sortOrder', 'ASC'], ['created_at', 'ASC']] });
  }
  async findById(id) { return ProfessionalPortfolioItem.findByPk(id); }
  async create(data) { return ProfessionalPortfolioItem.create(data); }
  async update(id, data) {
    const item = await ProfessionalPortfolioItem.findByPk(id);
    if (!item) return null;
    await item.update(data);
    return item;
  }
  async delete(id) {
    const count = await ProfessionalPortfolioItem.destroy({ where: { id } });
    return count > 0;
  }
}

export default new ProfessionalPortfolioRepository();
