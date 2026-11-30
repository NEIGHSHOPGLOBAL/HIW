/**
 * Admin Setting Service — runtime config editable from the panel.
 * GEMINI_MODEL/GEMINI_IMAGE_MODEL stay .env-only (deploy-time decision) — exposed read-only.
 */

import adminSettingRepository from '../../repositories/admin/AdminSettingRepository.js';

export class AdminSettingService {
  async get() {
    const row = await adminSettingRepository.get();
    return this.toDto(row);
  }

  async update(data) {
    const allowed = {};
    if (data.maintenanceMode !== undefined) allowed.maintenance_mode = Boolean(data.maintenanceMode);
    if (data.maintenanceMessage !== undefined) allowed.maintenance_message = data.maintenanceMessage;
    if (data.regenerateDailyLimit !== undefined) allowed.regenerate_daily_limit = parseInt(data.regenerateDailyLimit, 10) || 10;

    const row = await adminSettingRepository.update(allowed);
    return this.toDto(row);
  }

  toDto(row) {
    return {
      maintenanceMode: row.maintenance_mode,
      maintenanceMessage: row.maintenance_message,
      regenerateDailyLimit: row.regenerate_daily_limit,
      geminiModel: process.env.GEMINI_MODEL || null,
      geminiImageModel: process.env.GEMINI_IMAGE_MODEL || null,
      updatedAt: row.updatedAt,
    };
  }
}

export default new AdminSettingService();
