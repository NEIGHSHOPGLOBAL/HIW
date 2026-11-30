/**
 * Asset Repository — all database queries for the Asset entity.
 */

import { Asset } from '../models/index.js';

export class AssetRepository {
  async create(data) {
    return Asset.create(data);
  }

  async findById(id) {
    return Asset.findByPk(id);
  }
}

export default new AssetRepository();
