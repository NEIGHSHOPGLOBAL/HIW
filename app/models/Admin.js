import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class Admin extends Model {}

Admin.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(120), allowNull: false },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(20), defaultValue: 'super_admin' },
    status: { type: DataTypes.STRING(20), defaultValue: 'active' },
    last_login_at: DataTypes.DATE,
  },
  { sequelize, tableName: 'admins', modelName: 'Admin' }
);

export default Admin;
