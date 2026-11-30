/**
 * Admin Design Job Service — list/detail/retry/delete for operational visibility
 * into the AI pipeline. Unlike the old project, Design no longer has a plain
 * `imagePath` string — generated images are Asset rows reached via `design.image`,
 * and the job's source images aren't a Sequelize association (not added to
 * app/models/index.js by this workstream), so they're fetched manually by id.
 */

import adminDesignJobRepository from '../../repositories/admin/AdminDesignJobRepository.js';
import assetRepository from '../../repositories/AssetRepository.js';
import { buildMeta } from '../../support/adminQuery.js';
import { parseJsonArray } from '../../support/json.js';

export class AdminDesignJobService {
  async list(query) {
    const { rows, count, pagination } = await adminDesignJobRepository.findAndCountAll(query);
    return { data: rows.map((j) => this.toListDto(j)), meta: buildMeta(pagination, count) };
  }

  async detail(id) {
    const job = await adminDesignJobRepository.findById(id);
    if (!job) return null;

    const [roomPhotoAsset, roomMapAsset] = await Promise.all([
      job.room_photo_asset_id ? assetRepository.findById(job.room_photo_asset_id) : null,
      job.room_map_asset_id ? assetRepository.findById(job.room_map_asset_id) : null,
    ]);

    return this.toDetailDto(job, roomPhotoAsset, roomMapAsset);
  }

  async retry(id) {
    const job = await adminDesignJobRepository.findById(id);
    if (!job) return null;

    await adminDesignJobRepository.resetForRetry(id);

    const { default: designJobService } = await import('../DesignJobService.js');
    setImmediate(() =>
      designJobService.processJob(id).catch((err) => console.error(`[admin retry ${id}] worker crashed:`, err))
    );

    return { id, status: 'queued' };
  }

  async delete(id) {
    return adminDesignJobRepository.deleteWithDesigns(id);
  }

  toListDto(job) {
    return {
      id: job.id,
      roomType: job.room_type,
      styleId: job.style_id,
      status: job.status,
      progress: job.progress,
      sessionId: job.session_id,
      userId: job.user_id,
      designCount: (job.designs || []).length,
      errorCode: job.error_code,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      completedAt: job.completed_at,
    };
  }

  toDetailDto(job, roomPhotoAsset, roomMapAsset) {
    return {
      id: job.id,
      roomType: job.room_type,
      roomTypeOther: job.room_type_other,
      styleId: job.style_id,
      status: job.status,
      progress: job.progress,
      sessionId: job.session_id,
      userId: job.user_id,
      conceptCount: job.concept_count,
      preferences: job.preferences,
      options: job.options,
      roomStructure: job.room_structure,
      errorCode: job.error_code,
      errorMessage: job.error_message,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      completedAt: job.completed_at,
      roomPhotoAsset: roomPhotoAsset
        ? { id: roomPhotoAsset.id, url: roomPhotoAsset.url, width: roomPhotoAsset.width, height: roomPhotoAsset.height }
        : null,
      roomMapAsset: roomMapAsset
        ? { id: roomMapAsset.id, url: roomMapAsset.url, width: roomMapAsset.width, height: roomMapAsset.height }
        : null,
      designs: (job.designs || []).map((d) => ({
        id: d.id,
        title: d.title,
        badge: d.badge,
        description: d.description,
        imageUrl: d.image?.url || null,
        colors: parseJsonArray(d.colors, []),
        shoppingList: parseJsonArray(d.shopping_list, []),
        createdAt: d.createdAt,
      })),
    };
  }
}

export default new AdminDesignJobService();
