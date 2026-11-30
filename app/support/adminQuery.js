/**
 * Shared list-query helpers for admin endpoints — pagination, sort, search.
 * Every admin list endpoint supports ?page=&perPage=&sort=&dir=&search= the same way
 * (see admin_architecture.md §5 / ADMIN.md §6 — server-side, never fetch-all-and-filter).
 */

import { Op } from 'sequelize';

export function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(query.perPage, 10) || 25));
  return { page, perPage, limit: perPage, offset: (page - 1) * perPage };
}

/**
 * sort=<field> with optional leading "-" for descending, or dir=asc|desc.
 * Falls back to fallback.field/fallback.dir when the requested field isn't allowed.
 */
export function parseSort(query, allowedFields, fallback) {
  const raw = query.sort || '';
  const descPrefixed = raw.startsWith('-');
  let field = descPrefixed ? raw.slice(1) : raw;
  let dir = descPrefixed ? 'DESC' : query.dir === 'desc' ? 'DESC' : 'ASC';

  if (!field || !allowedFields.includes(field)) {
    field = fallback.field;
    dir = fallback.dir || 'DESC';
  }
  return [[field, dir]];
}

export function searchWhere(search, fields) {
  if (!search || !search.trim() || !fields.length) return null;
  const like = `%${search.trim()}%`;
  return { [Op.or]: fields.map((f) => ({ [f]: { [Op.like]: like } })) };
}

export function buildMeta({ page, perPage }, total) {
  return { total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

export function mergeWhere(...parts) {
  const clean = parts.filter(Boolean);
  if (!clean.length) return {};
  if (clean.length === 1) return clean[0];
  return { [Op.and]: clean };
}
