/**
 * Lead Repository — all database queries for the Lead entity.
 */

import { Op } from 'sequelize';
import Lead from '../models/Lead.js';
import LeadStatusHistory from '../models/LeadStatusHistory.js';

export class LeadRepository {
  async create(data) {
    return Lead.create(data);
  }

  async findById(id) {
    return Lead.findByPk(id);
  }

  /** Leads assigned to this professional, plus the unassigned pool they can pick up. */
  async findForProfessional(professionalId) {
    return Lead.findAll({
      where: { [Op.or]: [{ professionalId }, { professionalId: null }] },
      order: [['created_at', 'DESC']],
    });
  }

  /** Enquiries sent by this authenticated homeowner (user.md §11 connection history). */
  async findForUser(userId) {
    return Lead.findAll({ where: { userId }, order: [['created_at', 'DESC']] });
  }

  async updateStatus(id, status, { changedByAdminId = null, changedByProfessionalId = null } = {}) {
    const lead = await Lead.findByPk(id);
    if (!lead) return null;
    const fromStatus = lead.status;
    await lead.update({ status });
    await LeadStatusHistory.create({ leadId: id, fromStatus, toStatus: status, changedByAdminId, changedByProfessionalId });
    return lead;
  }
}

export default new LeadRepository();
