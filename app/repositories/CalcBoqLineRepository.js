/**
 * CalcBoqLine Repository — all database queries for the CalcBoqLine entity.
 */

import { CalcBoqLine } from '../models/index.js';

export class CalcBoqLineRepository {
  async findByProjectId(projectId) {
    return CalcBoqLine.findAll({ where: { project_id: projectId }, order: [['id', 'ASC']] });
  }

  async findManualByProjectId(projectId) {
    return CalcBoqLine.findAll({
      where: { project_id: projectId, source_tool: 'manual' },
      order: [['id', 'ASC']],
    });
  }

  async bulkCreate(rows) {
    return CalcBoqLine.bulkCreate(rows);
  }

  /** Replace-all semantics for the manual lines only — auto-generated lines are re-derived each time. */
  async replaceManualForProject(projectId, lines) {
    await CalcBoqLine.destroy({ where: { project_id: projectId, source_tool: 'manual' } });
    if (!lines.length) return [];
    return CalcBoqLine.bulkCreate(
      lines.map((line) => ({
        project_id: projectId,
        room: line.room || null,
        item: line.item,
        spec: line.spec || null,
        unit: line.unit || null,
        qty: line.qty || 0,
        rate: line.rate || 0,
        amount: (line.qty || 0) * (line.rate || 0),
        source_tool: 'manual',
      }))
    );
  }
}

export default new CalcBoqLineRepository();
