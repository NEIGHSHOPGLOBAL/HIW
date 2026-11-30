import portfolioRepository from '../repositories/ProfessionalPortfolioRepository.js';

export class ProfessionalPortfolioService {
  async list(professionalId) {
    const items = await portfolioRepository.findForProfessional(professionalId);
    return items.map((i) => this.toDto(i));
  }

  async create(professionalId, data) {
    const item = await portfolioRepository.create({
      professionalId,
      title: data.title,
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      projectUrl: data.projectUrl || null,
      sortOrder: data.sortOrder || 0,
    });
    return this.toDto(item);
  }

  async update(professionalId, itemId, data) {
    const existing = await portfolioRepository.findById(itemId);
    if (!existing || existing.professionalId !== professionalId) return null;
    const item = await portfolioRepository.update(itemId, data);
    return this.toDto(item);
  }

  async delete(professionalId, itemId) {
    const existing = await portfolioRepository.findById(itemId);
    if (!existing || existing.professionalId !== professionalId) return false;
    return portfolioRepository.delete(itemId);
  }

  toDto(item) {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl,
      projectUrl: item.projectUrl,
      sortOrder: item.sortOrder,
      createdAt: item.created_at,
    };
  }
}

export default new ProfessionalPortfolioService();
