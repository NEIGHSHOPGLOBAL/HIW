import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CreditPackage extends Model {}

CreditPackage.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    credits: { type: DataTypes.INTEGER, allowNull: false },
    price_inr: { type: DataTypes.INTEGER, allowNull: false },
    original_price_inr: DataTypes.INTEGER,
    bonus_credits: { type: DataTypes.INTEGER, defaultValue: 0 },
    description: DataTypes.STRING(500),
    display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_recommended: { type: DataTypes.BOOLEAN, defaultValue: false },
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
  },
  { sequelize, tableName: 'credit_packages', modelName: 'CreditPackage', createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default CreditPackage;
