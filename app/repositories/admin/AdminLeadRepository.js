/**
 * Admin Lead Repository — oversight of the matching pipeline (ADMIN.md §5.6).
 */

import { Op } from 'sequelize';
import Lead from '../../models/Lead.js';
import Professional from '../../models/Professional.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'name', 'status', 'source'];
const SORT_COLUMN_MAP = { createdAt: 'created_at' };

export class AdminLeadRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.source) filters.source = query.source;
    if (query.status) filters.status = query.status;
    if (query.assigned === 'true') filters.professionalId = { [Op.ne]: null };
    if (query.assigned === 'false') filters.professionalId = null;

    const where = mergeWhere(filters, searchWhere(query.search, ['name', 'email', 'phone']));

    const { rows, count } = await Lead.findAndCountAll({
      where,
      order,
      limit: pagination.limit,
      offset: pagination.offset,
      include: [{ model: Professional, as: 'professional', attributes: ['id', 'name', 'companyName'] }],
    });

    return { rows, count, pagination };
  }

  async findById(id) {
    return Lead.findByPk(id, { include: [{ model: Professional, as: 'professional' }] });
  }

  async updateStatus(id, status) {
    const lead = await Lead.findByPk(id);
    if (!lead) return null;
    await lead.update({ status });
    return lead;
  }

  async assign(id, professionalId) {
    const lead = await Lead.findByPk(id);
    if (!lead) return null;
    await lead.update({ professionalId: professionalId || null });
    return lead;
  }
}

export default new AdminLeadRepository();
