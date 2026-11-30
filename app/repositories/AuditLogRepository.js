/**
 * AuditLog Repository — all database queries for the AuditLog entity.
 * New schema (unlike the old project's adminId/adminName/entityType/entityId/metadata):
 * actor_id, action, entity, entity_id, before, after, ip. No adminName column —
 * AuditLogService joins against Admin by actor_id when listing for display.
 */

import { AuditLog } from '../models/index.js';
import { parsePagination, parseSort, mergeWhere } from '../support/adminQuery.js';

const SORT_COLUMN_MAP = { createdAt: 'created_at' };

export class AuditLogRepository {
  async record({ actorId, action, entity, entityId, before, after, ip }) {
    return AuditLog.create({
      actor_id: actorId ?? null,
      action,
      entity,
      entity_id: entityId !== undefined && entityId !== null ? String(entityId) : null,
      before: before ?? null,
      after: after ?? null,
      ip: ip ?? null,
    });
  }

  async findAndCountAll(query) {
    const pagination = parsePagination(query);
    const [[field, dir]] = parseSort(query, ['createdAt', 'action', 'entity'], { field: 'createdAt', dir: 'DESC' });
    const order = [[SORT_COLUMN_MAP[field] || field, dir]];

    const where = {};
    if (query.actorId) where.actor_id = query.actorId;
    if (query.action) where.action = query.action;
    if (query.entityType) where.entity = query.entityType;

    const { rows, count } = await AuditLog.findAndCountAll({
      where: mergeWhere(where),
      order,
      limit: pagination.limit,
      offset: pagination.offset,
    });

    return { rows, count, pagination };
  }

  async findForEntity(entity, entityId, limit = 20) {
    return AuditLog.findAll({
      where: { entity, entity_id: String(entityId) },
      order: [['created_at', 'DESC']],
      limit,
    });
  }
}

export default new AuditLogRepository();
