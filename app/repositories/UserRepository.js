/**
 * User Repository — all database queries for the User entity.
 */

import { User } from '../models/index.js';

export class UserRepository {
  async create(data) {
    return User.create(data);
  }

  async findById(id) {
    return User.findByPk(id);
  }

  async findByPhone(phone) {
    return User.findOne({ where: { phone } });
  }

  async update(id, data) {
    const user = await User.findByPk(id);
    if (!user) return null;
    await user.update(data);
    return user;
  }
}

export default new UserRepository();
