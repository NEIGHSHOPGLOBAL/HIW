/**
 * Admin Design Service.
 */

import adminDesignRepository from '../../repositories/admin/AdminDesignRepository.js';
import { buildMeta } from '../../support/adminQuery.js';
import { parseJsonArray } from '../../support/json.js';

export class AdminDesignService {
  async list(query) {
    const { rows, count, pagination } = await adminDesignRepository.findAndCountAll(query);
    return { data: rows.map((d) => this.toListDto(d)), meta: buildMeta(pagination, count) };
  }

  async detail(id) {
    const design = await adminDesignRepository.findById(id);
    return design ? this.toDetailDto(design) : null;
  }

  async delete(id) {
    return adminDesignRepository.delete(id);
  }

  toListDto(d) {
    const shoppingList = parseJsonArray(d.shopping_list, []);
    return {
      id: d.id,
      title: d.title,
      badge: d.badge,
      designJobId: d.job_id,
      imageUrl: d.image?.url || null,
      matchedCount: shoppingList.filter((i) => i.matched).length,
      unmatchedCount: shoppingList.filter((i) => !i.matched).length,
      createdAt: d.createdAt,
    };
  }

  toDetailDto(d) {
    return {
      id: d.id,
      title: d.title,
      badge: d.badge,
      description: d.description,
      designJobId: d.job_id,
      imageUrl: d.image?.url || null,
      colors: parseJsonArray(d.colors, []),
      shoppingList: parseJsonArray(d.shopping_list, []),
      productReferences: parseJsonArray(d.product_references, []),
      costEstimate: d.cost_estimate || null,
      createdAt: d.createdAt,
      job: d.job ? { id: d.job.id, roomType: d.job.room_type, styleId: d.job.style_id, status: d.job.status } : null,
    };
  }
}

export default new AdminDesignService();
