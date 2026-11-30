import ProfessionalPlanPurchase from '../models/ProfessionalPlanPurchase.js';
import ProfessionalListingPlan from '../models/ProfessionalListingPlan.js';

export class ProfessionalPlanPurchaseRepository {
  async create(data) { return ProfessionalPlanPurchase.create(data); }
  async findForProfessional(professionalId) {
    return ProfessionalPlanPurchase.findAll({
      where: { professionalId },
      include: [{ model: ProfessionalListingPlan, as: 'plan' }],
      order: [['created_at', 'DESC']],
    });
  }
}

export default new ProfessionalPlanPurchaseRepository();
