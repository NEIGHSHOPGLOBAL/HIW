import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const ProfessionalPlanPurchase = sequelize.define(
  'ProfessionalPlanPurchase',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    professionalId: { type: DataTypes.INTEGER, allowNull: false },
    planId: { type: DataTypes.INTEGER, allowNull: false },
    amountInr: { type: DataTypes.INTEGER, allowNull: false },
    gateway: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'mock' },
    gatewayRef: { type: DataTypes.STRING(100), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'mock_paid' },
  },
  { tableName: 'professional_plan_purchases', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: false }
);

export default ProfessionalPlanPurchase;
