/**
 * Admin Directory Ranking Config Controller (partner.md §7).
 */

import rankingConfigRepository from '../../repositories/DirectoryRankingConfigRepository.js';
import auditLogService from '../../services/AuditLogService.js';
import ApiResponse from '../../http/responses/ApiResponse.js';

function toDto(row) {
  return {
    locationWeight: row.locationWeight,
    categoryWeight: row.categoryWeight,
    completenessWeight: row.completenessWeight,
    verificationWeight: row.verificationWeight,
    experienceWeight: row.experienceWeight,
    updatedAt: row.updated_at,
  };
}

export class AdminRankingConfigController {
  async show(req, res, next) {
    try { ApiResponse.ok(res, toDto(await rankingConfigRepository.get())); } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const allowed = {};
      for (const k of ['locationWeight', 'categoryWeight', 'completenessWeight', 'verificationWeight', 'experienceWeight']) {
        if (req.body?.[k] !== undefined) allowed[k] = Math.max(0, parseInt(req.body[k], 10) || 0);
      }
      const row = await rankingConfigRepository.update(allowed);
      await auditLogService.record(req, { action: 'ranking_config.update', entityType: 'ranking_config', entityId: '1', metadata: allowed });
      ApiResponse.ok(res, toDto(row));
    } catch (err) { next(err); }
  }
}

export default new AdminRankingConfigController();
