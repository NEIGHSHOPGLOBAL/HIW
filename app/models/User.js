import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class User extends Model {}

User.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    phone: DataTypes.STRING(20),
    email: DataTypes.STRING(120),
    name: DataTypes.STRING(120),
    password_hash: DataTypes.STRING(255),
    role: { type: DataTypes.STRING(20), defaultValue: 'user' },
    status: { type: DataTypes.STRING(20), defaultValue: 'active' },
    last_login_at: DataTypes.DATE,
    city: DataTypes.STRING(80),
    user_type: DataTypes.STRING(20),
    credit_balance: { type: DataTypes.INTEGER, defaultValue: 0 },
    free_credits_granted_at: DataTypes.DATE,
  },
  { sequelize, tableName: 'users', modelName: 'User', createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default User;
