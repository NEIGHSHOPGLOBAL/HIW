import { CreditPackage } from '../models/index.js';

export class CreditPackageRepository {
  async findActive() {
    return CreditPackage.findAll({ where: { is_active: true }, order: [['display_order', 'ASC']] });
  }

  async findAll() {
    return CreditPackage.findAll({ order: [['display_order', 'ASC']] });
  }

  async findById(id) {
    return CreditPackage.findByPk(id);
  }

  async create(data) {
    return CreditPackage.create(data);
  }

  async update(id, data) {
    const pkg = await CreditPackage.findByPk(id);
    if (!pkg) return null;
    await pkg.update(data);
    return pkg;
  }
}

export default new CreditPackageRepository();
