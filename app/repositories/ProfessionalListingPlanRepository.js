import ProfessionalListingPlan from '../models/ProfessionalListingPlan.js';

export class ProfessionalListingPlanRepository {
  async findActive() {
    return ProfessionalListingPlan.findAll({ where: { isActive: true }, order: [['price_inr', 'ASC']] });
  }
  async findAll() {
    return ProfessionalListingPlan.findAll({ order: [['price_inr', 'ASC']] });
  }
  async findByKey(key) { return ProfessionalListingPlan.findOne({ where: { key } }); }
  async findById(id) { return ProfessionalListingPlan.findByPk(id); }
  async create(data) { return ProfessionalListingPlan.create(data); }
  async update(id, data) {
    const plan = await ProfessionalListingPlan.findByPk(id);
    if (!plan) return null;
    await plan.update(data);
    return plan;
  }
}

export default new ProfessionalListingPlanRepository();
