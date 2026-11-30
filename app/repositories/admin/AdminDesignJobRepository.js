/**
 * Admin Design Job Repository — list/detail/mutate queries for the admin panel.
 * New schema is snake_case throughout (room_type, style_id, error_code, created_at…).
 */

import { Op } from 'sequelize';
import { DesignJob, Design, Asset } from '../../models/index.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'updatedAt', 'status', 'roomType', 'styleId', 'progress'];
const SORT_COLUMN_MAP = { createdAt: 'created_at', updatedAt: 'updated_at', roomType: 'room_type', styleId: 'style_id' };

export class AdminDesignJobRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.status) filters.status = query.status;
    if (query.roomType) filters.room_type = query.roomType;
    if (query.styleId) filters.style_id = query.styleId;
    if (query.hasError === 'true') filters.error_code = { [Op.ne]: null };

    const where = mergeWhere(filters, searchWhere(query.search, ['id', 'room_type', 'style_id', 'session_id']));

    const { rows, count } = await DesignJob.findAndCountAll({
      where,
      order,
      limit: pagination.limit,
      offset: pagination.offset,
      include: [{ model: Design, as: 'designs', attributes: ['id'] }],
    });

    return { rows, count, pagination };
  }

  async findById(id) {
    return DesignJob.findByPk(id, {
      include: [{ model: Design, as: 'designs', include: [{ model: Asset, as: 'image' }] }],
    });
  }

  async resetForRetry(id) {
    await DesignJob.update(
      { status: 'queued', progress: 0, error_code: null, error_message: null },
      { where: { id } }
    );
    return DesignJob.findByPk(id);
  }

  async deleteWithDesigns(id) {
    await Design.destroy({ where: { job_id: id } });
    const count = await DesignJob.destroy({ where: { id } });
    return count > 0;
  }
}

export default new AdminDesignJobRepository();
