import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { parseJsonArray } from '../support/json.js';

const ProfessionalListingPlan = sequelize.define(
  'ProfessionalListingPlan',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    key: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    priceInr: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    billingPeriod: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'month' },
    features: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonArray(this.getDataValue('features'), []); },
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'professional_listing_plans', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default ProfessionalListingPlan;
