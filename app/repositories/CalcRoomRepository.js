/**
 * CalcRoom Repository — all database queries for the CalcRoom entity.
 */

import { CalcRoom } from '../models/index.js';

export class CalcRoomRepository {
  async findByProjectId(projectId) {
    return CalcRoom.findAll({ where: { project_id: projectId }, order: [['sort', 'ASC'], ['id', 'ASC']] });
  }

  async bulkCreate(rows) {
    return CalcRoom.bulkCreate(rows);
  }

  /** Replace-all semantics: delete every room for the project, then insert the new set. */
  async replaceAllForProject(projectId, rooms) {
    await CalcRoom.destroy({ where: { project_id: projectId } });
    if (!rooms.length) return [];
    return CalcRoom.bulkCreate(
      rooms.map((room, index) => ({
        project_id: projectId,
        name: room.name,
        length: room.length,
        breadth: room.breadth,
        height: room.height ?? 10,
        doors: room.doors ?? 0,
        windows: room.windows ?? 0,
        sort: room.sort ?? index,
      }))
    );
  }
}

export default new CalcRoomRepository();
