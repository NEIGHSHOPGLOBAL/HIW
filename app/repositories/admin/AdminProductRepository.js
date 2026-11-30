/**
 * Admin Product Repository — the catalog behind "Shop the Look" matching (ADMIN.md §5.7).
 */

import Product from '../../models/Product.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'name', 'category', 'price'];
const SORT_COLUMN_MAP = { createdAt: 'created_at' };

export class AdminProductRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'name', dir: 'ASC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.category) filters.category = query.category;
    if (query.active === 'true') filters.active = true;
    if (query.active === 'false') filters.active = false;

    const where = mergeWhere(filters, searchWhere(query.search, ['name', 'category', 'material']));

    const { rows, count } = await Product.findAndCountAll({ where, order, limit: pagination.limit, offset: pagination.offset });
    return { rows, count, pagination };
  }

  async findById(id) {
    return Product.findByPk(id);
  }

  async create(data) {
    return Product.create(data);
  }

  async update(id, data) {
    const product = await Product.findByPk(id);
    if (!product) return null;
    await product.update(data);
    return product;
  }

  async delete(id) {
    const count = await Product.destroy({ where: { id } });
    return count > 0;
  }

  async deactivate(id) {
    return this.update(id, { active: false });
  }
}

export default new AdminProductRepository();
