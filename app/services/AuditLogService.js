/**
 * AuditLog Service — the single write-through every mutating admin action calls.
 * Adapted to the new AuditLog schema (actor_id/entity/entity_id/before/after/ip —
 * no adminName column), so toDto() looks up the actor's name by id for display
 * instead of reading a denormalized column.
 */

import auditLogRepository from '../repositories/AuditLogRepository.js';
import { Admin } from '../models/index.js';

export class AuditLogService {
  async record(req, { action, entity, entityType, entityId, metadata, before }) {
    return auditLogRepository.record({
      actorId: req.adminId,
      action,
      entity: entity || entityType,
      entityId,
      before: before || null,
      after: metadata || null,
      ip: req.ip,
    });
  }

  async list(query) {
    const { rows, count, pagination } = await auditLogRepository.findAndCountAll(query);
    const actorIds = [...new Set(rows.map((r) => r.actor_id).filter((id) => id !== null && id !== undefined))];
    const admins = actorIds.length ? await Admin.findAll({ where: { id: actorIds } }) : [];
    const nameById = new Map(admins.map((a) => [a.id, a.name]));
    return {
      data: rows.map((r) => this.toDto(r, nameById)),
      meta: {
        total: count,
        page: pagination.page,
        perPage: pagination.perPage,
        totalPages: Math.max(1, Math.ceil(count / pagination.perPage)),
      },
    };
  }

  async forEntity(entity, entityId) {
    const rows = await auditLogRepository.findForEntity(entity, entityId);
    return rows.map((r) => this.toDto(r));
  }

  toDto(log, nameById = new Map()) {
    return {
      id: log.id,
      adminId: log.actor_id,
      adminName: nameById.get(log.actor_id) || null,
      action: log.action,
      entityType: log.entity,
      entityId: log.entity_id,
      metadata: log.after,
      createdAt: log.createdAt,
    };
  }
}

export default new AuditLogService();
