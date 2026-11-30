/**
 * Seeds a default super admin: admin@homeinteriorsworld.in / Admin@12345 (change after first login).
 */

import bcrypt from 'bcryptjs';
import { sequelize } from '../../config/db.js';
import '../../app/models/index.js';
import { Admin } from '../../app/models/index.js';

export default async function seed() {
  await sequelize.authenticate();
  const existing = await Admin.findOne({ where: { email: 'admin@homeinteriorsworld.in' } });
  if (existing) return;

  await Admin.create({
    name: 'Super Admin',
    email: 'admin@homeinteriorsworld.in',
    password_hash: await bcrypt.hash('Admin@12345', 10),
    role: 'super_admin',
    status: 'active',
  });
}
