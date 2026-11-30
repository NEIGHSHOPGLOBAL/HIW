/**
 * CalcToolData Repository — all database queries for the CalcToolData entity.
 * One row per (project_id, tool_key) — unique index enforced at the DB level.
 */

import { CalcToolData } from '../models/index.js';

export class CalcToolDataRepository {
  async findByProjectAndTool(projectId, toolKey) {
    return CalcToolData.findOne({ where: { project_id: projectId, tool_key: toolKey } });
  }

  async findAllByProjectId(projectId) {
    return CalcToolData.findAll({ where: { project_id: projectId } });
  }

  async upsert(projectId, toolKey, { inputs, results }) {
    const existing = await this.findByProjectAndTool(projectId, toolKey);
    if (existing) {
      await existing.update({ inputs, results });
      return existing;
    }
    return CalcToolData.create({ project_id: projectId, tool_key: toolKey, inputs, results });
  }
}

export default new CalcToolDataRepository();
