/**
 * Credit Package Service — admin-managed catalogue + public listing (user.md §8).
 */

import creditPackageRepository from '../repositories/CreditPackageRepository.js';

export class CreditPackageService {
  async listActive() {
    const packages = await creditPackageRepository.findActive();
    return packages.map((p) => this.toDto(p));
  }

  async listAll() {
    const packages = await creditPackageRepository.findAll();
    return packages.map((p) => this.toDto(p));
  }

  async create(data) {
    const pkg = await creditPackageRepository.create({
      name: data.name,
      credits: Number(data.credits),
      price_inr: Number(data.priceInr),
      original_price_inr: data.originalPriceInr != null ? Number(data.originalPriceInr) : null,
      bonus_credits: Number(data.bonusCredits || 0),
      description: data.description || null,
      display_order: Number(data.displayOrder || 0),
      is_active: data.isActive ?? true,
      is_recommended: data.isRecommended ?? false,
      start_date: data.startDate || null,
      end_date: data.endDate || null,
    });
    return this.toDto(pkg);
  }

  async update(id, data) {
    const payload = {};
    const map = {
      name: 'name',
      credits: 'credits',
      priceInr: 'price_inr',
      originalPriceInr: 'original_price_inr',
      bonusCredits: 'bonus_credits',
      description: 'description',
      displayOrder: 'display_order',
      isActive: 'is_active',
      isRecommended: 'is_recommended',
      startDate: 'start_date',
      endDate: 'end_date',
    };
    for (const [key, column] of Object.entries(map)) {
      if (data[key] !== undefined) payload[column] = data[key];
    }
    const pkg = await creditPackageRepository.update(id, payload);
    return pkg ? this.toDto(pkg) : null;
  }

  async getById(id) {
    const pkg = await creditPackageRepository.findById(id);
    return pkg ? this.toDto(pkg) : null;
  }

  toDto(pkg) {
    return {
      id: pkg.id,
      name: pkg.name,
      credits: pkg.credits,
      priceInr: pkg.price_inr,
      originalPriceInr: pkg.original_price_inr,
      bonusCredits: pkg.bonus_credits,
      pricePerCredit: Math.round((pkg.price_inr / (pkg.credits + pkg.bonus_credits)) * 100) / 100,
      description: pkg.description,
      displayOrder: pkg.display_order,
      isActive: pkg.is_active,
      isRecommended: pkg.is_recommended,
      startDate: pkg.start_date,
      endDate: pkg.end_date,
    };
  }
}

export default new CreditPackageService();
