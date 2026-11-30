/**
 * Admin Auth Service — verifies admin credentials and issues a JWT session token.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../../../config/jwt.js';
import adminRepository from '../../repositories/AdminRepository.js';

export class InvalidCredentialsError extends Error {}

export class AdminAuthService {
  async login(email, password) {
    const admin = await adminRepository.findByEmail(email);
    if (!admin) throw new InvalidCredentialsError('Invalid email or password');

    const matches = await bcrypt.compare(password || '', admin.password_hash);
    if (!matches) throw new InvalidCredentialsError('Invalid email or password');

    if (admin.status !== 'active') throw new InvalidCredentialsError('Invalid email or password');

    await adminRepository.touchLastLogin(admin);

    const token = jwt.sign(
      { adminId: admin.id, adminName: admin.name, adminRole: admin.role },
      jwtConfig.secret,
      { expiresIn: '12h' }
    );

    return {
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    };
  }

  async me(adminId) {
    const admin = await adminRepository.findById(adminId);
    if (!admin) return null;
    return { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
  }
}

export default new AdminAuthService();
