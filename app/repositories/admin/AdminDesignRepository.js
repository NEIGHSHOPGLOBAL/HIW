/**
 * Admin Design Repository — browse/moderate individual generated results.
 */

import { Design, DesignJob, Asset } from '../../models/index.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'title', 'badge'];
const SORT_COLUMN_MAP = { createdAt: 'created_at' };

export class AdminDesignRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.badge) filters.badge = query.badge;
    if (query.designJobId) filters.job_id = query.designJobId;

    const where = mergeWhere(filters, searchWhere(query.search, ['id', 'title', 'badge', 'job_id']));

    const { rows, count } = await Design.findAndCountAll({
      where,
      order,
      limit: pagination.limit,
      offset: pagination.offset,
      include: [{ model: Asset, as: 'image' }],
    });

    return { rows, count, pagination };
  }

  async findById(id) {
    return Design.findByPk(id, {
      include: [{ model: DesignJob, as: 'job' }, { model: Asset, as: 'image' }],
    });
  }

  async delete(id) {
    const count = await Design.destroy({ where: { id } });
    return count > 0;
  }
}

export default new AdminDesignRepository();
