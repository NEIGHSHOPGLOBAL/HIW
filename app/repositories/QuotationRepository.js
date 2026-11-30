/**
 * Quotation Repository — all database queries for the Quotation entity.
 */

import { Quotation } from '../models/index.js';

export class QuotationRepository {
  async create(data) {
    return Quotation.create(data);
  }

  async findById(id) {
    return Quotation.findByPk(id);
  }

  async findByShareSlug(slug) {
    return Quotation.findOne({ where: { share_slug: slug } });
  }

  async findLatestByProjectId(projectId) {
    return Quotation.findOne({ where: { project_id: projectId }, order: [['created_at', 'DESC']] });
  }

  async findAllByProjectId(projectId) {
    return Quotation.findAll({ where: { project_id: projectId }, order: [['created_at', 'DESC']] });
  }

  async update(id, data) {
    const quotation = await Quotation.findByPk(id);
    if (!quotation) return null;
    await quotation.update(data);
    return quotation;
  }
}

export default new QuotationRepository();
