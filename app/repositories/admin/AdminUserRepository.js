/**
 * Admin User Repository — basic list/search/view/delete for registered customer
 * accounts. New User model is a simple homeowner account (phone, email, name,
 * role, status) — no companyName/richer profile fields like the old project.
 */

import { User } from '../../models/index.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['id', 'createdAt', 'name', 'email'];
const SORT_COLUMN_MAP = { createdAt: 'created_at' };

export class AdminUserRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'id', dir: 'ASC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const where = mergeWhere(searchWhere(query.search, ['name', 'email', 'phone']));

    const { rows, count } = await User.findAndCountAll({ where, order, limit: pagination.limit, offset: pagination.offset });
    return { rows, count, pagination };
  }

  async findById(id) {
    return User.findByPk(id);
  }

  async delete(id) {
    const count = await User.destroy({ where: { id } });
    return count > 0;
  }
}

export default new AdminUserRepository();
