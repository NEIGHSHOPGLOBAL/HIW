/**
 * Admin Repository — all database queries for the Admin entity.
 */

import { Admin } from '../models/index.js';

export class AdminRepository {
  async findByEmail(email) {
    return Admin.findOne({ where: { email } });
  }

  async findById(id) {
    return Admin.findByPk(id);
  }

  async touchLastLogin(admin) {
    return admin.update({ last_login_at: new Date() });
  }
}

export default new AdminRepository();
