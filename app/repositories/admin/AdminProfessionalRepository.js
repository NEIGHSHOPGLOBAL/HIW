/**
 * Admin Professional Repository — the moderation queue (ADMIN.md §5.5).
 */

import Professional from '../../models/Professional.js';
import Lead from '../../models/Lead.js';
import { fn, col } from 'sequelize';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'name', 'status', 'planTier', 'city'];
const SORT_COLUMN_MAP = { createdAt: 'created_at', planTier: 'plan_tier' };

export class AdminProfessionalRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.status) filters.status = query.status;
    if (query.planTier) filters.planTier = query.planTier;
    if (query.city) filters.city = query.city;
    if (query.specialization) filters.specialization = query.specialization;

    const where = mergeWhere(filters, searchWhere(query.search, ['name', 'email', 'companyName', 'city']));

    const { rows, count } = await Professional.findAndCountAll({ where, order, limit: pagination.limit, offset: pagination.offset });

    const leadCounts = await Lead.findAll({
      attributes: ['professionalId', [fn('COUNT', col('id')), 'count']],
      where: { professionalId: rows.map((r) => r.id) },
      group: ['professionalId'],
      raw: true,
    });
    const leadCountMap = Object.fromEntries(leadCounts.map((l) => [l.professionalId, Number(l.count)]));

    return { rows, count, pagination, leadCountMap };
  }

  async findById(id) {
    return Professional.findByPk(id, { include: [{ model: Lead, as: 'leads' }] });
  }

  async updateStatus(id, status) {
    const pro = await Professional.findByPk(id);
    if (!pro) return null;
    await pro.update({ status });
    return pro;
  }

  async updatePlan(id, planTier) {
    const pro = await Professional.findByPk(id);
    if (!pro) return null;
    await pro.update({ planTier });
    return pro;
  }

  async delete(id) {
    const count = await Professional.destroy({ where: { id } });
    return count > 0;
  }
}

export default new AdminProfessionalRepository();
