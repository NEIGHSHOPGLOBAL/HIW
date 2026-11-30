/**
 * Upload Service — persists an uploaded file's metadata as an Asset.
 */

import { imageSize } from 'image-size';
import assetRepository from '../repositories/AssetRepository.js';
import { toPublicUrl } from '../../config/storage.js';

export class UploadService {
  async storeUpload({ file, type, sessionId, userId }) {
    let width = null;
    let height = null;
    try {
      const dimensions = imageSize(file.path);
      width = dimensions.width ?? null;
      height = dimensions.height ?? null;
    } catch {
      // Non-fatal — dimensions are informational only.
    }

    const asset = await assetRepository.create({
      id: file.assetId,
      type,
      url: toPublicUrl(`uploads/${file.filename}`),
      mime: file.mimetype,
      width,
      height,
      size: file.size,
      session_id: sessionId || null,
      owner_user_id: userId || null,
      status: 'active',
    });

    return this.toDto(asset);
  }

  toDto(asset) {
    return {
      assetId: asset.id,
      type: asset.type,
      url: asset.url,
      mimeType: asset.mime,
      width: asset.width,
      height: asset.height,
      bytes: asset.size,
      createdAt: asset.created_at,
    };
  }
}

export default new UploadService();
