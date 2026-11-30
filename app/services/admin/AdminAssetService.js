/**
 * Admin Asset Service.
 */

import fs from 'fs';
import adminAssetRepository from '../../repositories/admin/AdminAssetRepository.js';
import { buildMeta } from '../../support/adminQuery.js';
import { toDiskPath } from '../../../config/storage.js';

function safeUnlink(url) {
  try {
    const diskPath = toDiskPath(url);
    fs.unlink(diskPath, () => {
      // Swallow errors — file may already be gone, or the URL doesn't map to local disk.
    });
  } catch {
    // toDiskPath() can throw if `url` isn't under our APP_URL (e.g. an external/CDN url) — ignore.
  }
}

export class AdminAssetService {
  async list(query) {
    const { rows, count, pagination } = await adminAssetRepository.findAndCountAll(query);
    return { data: rows.map((a) => this.toDto(a)), meta: buildMeta(pagination, count) };
  }

  async delete(id) {
    const asset = await adminAssetRepository.delete(id);
    if (!asset) return false;
    safeUnlink(asset.url);
    return true;
  }

  async cleanupOrphaned(days = 30) {
    const deleted = await adminAssetRepository.deleteOrphanedOlderThan(days);
    deleted.forEach((a) => safeUnlink(a.url));
    return { deletedCount: deleted.length, ids: deleted.map((a) => a.id) };
  }

  toDto(a) {
    return {
      id: a.id,
      type: a.type,
      mimeType: a.mime,
      width: a.width,
      height: a.height,
      bytes: a.size,
      url: a.url,
      sessionId: a.session_id,
      userId: a.owner_user_id,
      createdAt: a.createdAt,
    };
  }
}

export default new AdminAssetService();
