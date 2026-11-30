/**
 * Admin Asset Repository — storage housekeeping. Assets live either on local disk
 * (public/uploads, public/designs) or as whatever `url` points to; cleanup resolves
 * the disk path via config/storage.js's toDiskPath() at the service layer.
 */

import { Op } from 'sequelize';
import { sequelize } from '../../../config/db.js';
import { Asset } from '../../models/index.js';
import { parsePagination, parseSort, searchWhere, mergeWhere } from '../../support/adminQuery.js';

const SORTABLE = ['createdAt', 'bytes', 'type'];
const SORT_COLUMN_MAP = { createdAt: 'created_at', bytes: 'size' };

async function orphanedIds() {
  const [rows] = await sequelize.query(`
    SELECT a.id FROM assets a
    WHERE NOT EXISTS (SELECT 1 FROM design_jobs j WHERE j.room_photo_asset_id = a.id)
      AND NOT EXISTS (SELECT 1 FROM design_jobs j WHERE j.room_map_asset_id = a.id)
      AND NOT EXISTS (SELECT 1 FROM designs d WHERE d.image_asset_id = a.id)
  `);
  return rows.map((r) => r.id);
}

export class AdminAssetRepository {
  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, SORTABLE, { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const filters = {};
    if (query.type) filters.type = query.type;
    if (query.orphaned === 'true') {
      const ids = await orphanedIds();
      filters.id = { [Op.in]: ids.length ? ids : ['__none__'] };
    }

    const where = mergeWhere(filters, searchWhere(query.search, ['id', 'session_id']));

    const { rows, count } = await Asset.findAndCountAll({ where, order, limit: pagination.limit, offset: pagination.offset });
    return { rows, count, pagination };
  }

  async findById(id) {
    return Asset.findByPk(id);
  }

  /** Returns the deleted row (or null if it didn't exist) so the caller can clean up its on-disk file. */
  async delete(id) {
    const asset = await Asset.findByPk(id);
    if (!asset) return null;
    await Asset.destroy({ where: { id } });
    return asset;
  }

  /** Returns the deleted rows so the caller can clean up their on-disk files. */
  async deleteOrphanedOlderThan(days) {
    const ids = await orphanedIds();
    if (!ids.length) return [];
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const toDelete = await Asset.findAll({ where: { id: { [Op.in]: ids }, created_at: { [Op.lte]: cutoff } } });
    if (toDelete.length) await Asset.destroy({ where: { id: { [Op.in]: toDelete.map((a) => a.id) } } });
    return toDelete;
  }
}

export default new AdminAssetRepository();
