/**
 * Design Repository — all database queries for the Design entity.
 */

import { Design, Asset } from '../models/index.js';

export class DesignRepository {
  async bulkCreate(rows) {
    return Design.bulkCreate(rows);
  }

  async create(data) {
    return Design.create(data);
  }

  async findById(id) {
    return Design.findByPk(id, { include: [{ model: Asset, as: 'image' }] });
  }

  async findByJobId(jobId) {
    return Design.findAll({ where: { job_id: jobId }, order: [['created_at', 'ASC']] });
  }

  async update(id, data) {
    const design = await this.findById(id);
    if (!design) return null;
    await design.update(data);
    return design;
  }

  async destroy(id) {
    const design = await Design.findByPk(id);
    if (!design) return false;
    await design.destroy();
    return true;
  }
}

export default new DesignRepository();
