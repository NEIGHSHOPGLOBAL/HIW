/**
 * DesignJob Repository — all database queries for the DesignJob entity.
 */

import { DesignJob, Design, Asset } from '../models/index.js';

export class DesignJobRepository {
  async create(data) {
    return DesignJob.create(data);
  }

  async findById(id) {
    return DesignJob.findByPk(id, {
      include: [{ model: Design, as: 'designs', include: [{ model: Asset, as: 'image' }] }],
    });
  }

  /** All jobs owned by this authenticated user, newest first (user.md §10 history). */
  async findForUser(userId) {
    return DesignJob.findAll({
      where: { user_id: userId },
      include: [{ model: Design, as: 'designs', include: [{ model: Asset, as: 'image' }] }],
      order: [['created_at', 'DESC']],
    });
  }

  async update(id, data) {
    const job = await DesignJob.findByPk(id);
    if (!job) return null;
    await job.update(data);
    return job;
  }
}

export default new DesignJobRepository();
