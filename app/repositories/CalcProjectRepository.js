/**
 * CalcProject Repository — all database queries for the CalcProject entity.
 */

import { CalcProject, CalcRoom, CalcToolData, CalcBoqLine, Quotation } from '../models/index.js';

export class CalcProjectRepository {
  async create(data) {
    return CalcProject.create(data);
  }

  async findById(id) {
    return CalcProject.findByPk(id);
  }

  async findByIdWithRelations(id) {
    return CalcProject.findByPk(id, {
      include: [
        { model: CalcRoom, as: 'rooms' },
        { model: CalcToolData, as: 'toolData' },
        { model: CalcBoqLine, as: 'boqLines' },
        { model: Quotation, as: 'quotations' },
      ],
      order: [[{ model: CalcRoom, as: 'rooms' }, 'sort', 'ASC']],
    });
  }

  async listForRequester({ userId, sessionId }) {
    const where = {};
    if (userId) where.owner_user_id = userId;
    else if (sessionId) where.session_id = sessionId;
    else return [];

    return CalcProject.findAll({ where, order: [['updated_at', 'DESC']] });
  }

  async update(id, data) {
    const project = await CalcProject.findByPk(id);
    if (!project) return null;
    await project.update(data);
    return project;
  }

  async delete(id) {
    const project = await CalcProject.findByPk(id);
    if (!project) return false;
    await project.destroy();
    return true;
  }
}

export default new CalcProjectRepository();
