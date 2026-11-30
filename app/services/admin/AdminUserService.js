/**
 * Admin User Service — basic list/search/view/delete.
 */

import adminUserRepository from '../../repositories/admin/AdminUserRepository.js';
import { buildMeta } from '../../support/adminQuery.js';

export class AdminUserService {
  async list(query) {
    const { rows, count, pagination } = await adminUserRepository.findAndCountAll(query);
    return { data: rows.map((u) => this.toDto(u)), meta: buildMeta(pagination, count) };
  }

  async detail(id) {
    const user = await adminUserRepository.findById(id);
    return user ? this.toDto(user) : null;
  }

  async delete(id) {
    return adminUserRepository.delete(id);
  }

  toDto(u) {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
      city: u.city,
      userType: u.user_type,
      creditBalance: u.credit_balance,
      lastLoginAt: u.last_login_at,
      createdAt: u.createdAt,
    };
  }
}

export default new AdminUserService();
