/**
 * Admin Product Service.
 */

import adminProductRepository from '../../repositories/admin/AdminProductRepository.js';
import { buildMeta } from '../../support/adminQuery.js';

export class AdminProductService {
  async list(query) {
    const { rows, count, pagination } = await adminProductRepository.findAndCountAll(query);
    return { data: rows.map((p) => this.toDto(p)), meta: buildMeta(pagination, count) };
  }

  async detail(id) {
    const product = await adminProductRepository.findById(id);
    return product ? this.toDto(product) : null;
  }

  async create(data) {
    const product = await adminProductRepository.create({
      category: data.category,
      name: data.name,
      description: data.description || null,
      price: data.price,
      material: data.material || null,
      imageUrl: data.imageUrl || null,
      active: data.active ?? true,
    });
    return this.toDto(product);
  }

  async update(id, data) {
    const product = await adminProductRepository.update(id, data);
    return product ? this.toDto(product) : null;
  }

  async delete(id) {
    return adminProductRepository.delete(id);
  }

  async deactivate(id) {
    const product = await adminProductRepository.deactivate(id);
    return product ? this.toDto(product) : null;
  }

  toDto(p) {
    return {
      id: p.id,
      category: p.category,
      name: p.name,
      description: p.description,
      price: p.price,
      material: p.material,
      imageUrl: p.imageUrl,
      active: p.active,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    };
  }
}

export default new AdminProductService();
