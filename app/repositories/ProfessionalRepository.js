/**
 * Professional Repository — all database queries for the Professional entity.
 */

import { Op } from 'sequelize';
import Professional from '../models/Professional.js';
import ProfessionalVerification from '../models/ProfessionalVerification.js';

export class ProfessionalRepository {
  async create(data) {
    return Professional.create(data);
  }

  async findById(id) {
    return Professional.findByPk(id);
  }

  async findByEmail(email) {
    return Professional.findOne({ where: { email } });
  }

  async update(id, data) {
    const pro = await Professional.findByPk(id);
    if (!pro) return null;
    await pro.update(data);
    return pro;
  }

  async findApproved() {
    return Professional.findAll({ where: { status: 'approved' }, order: [['created_at', 'DESC']] });
  }

  /** Directory search — status=approved always, plus optional filters (partner.md §5). */
  async searchDirectory({ city, state, category, serviceArea, verificationStatus, minExperience } = {}) {
    const where = { status: 'approved' };
    if (city) where.city = city;
    if (state) where.state = state;
    if (minExperience) where.yearsExperience = { [Op.gte]: Number(minExperience) };

    const include = [{ model: ProfessionalVerification, as: 'verification', required: false }];
    if (verificationStatus) {
      include[0].required = true;
      include[0].where = { status: verificationStatus };
    }

    const rows = await Professional.findAll({ where, include, order: [['created_at', 'DESC']] });

    return rows.filter((pro) => {
      if (category && !(pro.categories || []).some((c) => String(c).toLowerCase() === String(category).toLowerCase())) {
        if (String(pro.specialization || '').toLowerCase() !== String(category).toLowerCase()) return false;
      }
      if (serviceArea && !(pro.serviceAreas || []).some((a) => String(a).toLowerCase().includes(String(serviceArea).toLowerCase()))) {
        return false;
      }
      return true;
    });
  }
}

export default new ProfessionalRepository();
