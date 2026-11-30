/**
 * Professional Model — interior design professionals listed on the platform.
 */

import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { parseJsonArray, parseJsonObject } from '../support/json.js';

const Professional = sequelize.define(
  'Professional',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    companyName: { type: DataTypes.STRING(255), allowNull: true },
    specialization: { type: DataTypes.STRING(120), allowNull: true },
    categories: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonArray(this.getDataValue('categories'), []); },
    },
    city: { type: DataTypes.STRING(120), allowNull: true },
    state: { type: DataTypes.STRING(120), allowNull: true },
    serviceAreas: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonArray(this.getDataValue('serviceAreas'), []); },
    },
    portfolioUrl: { type: DataTypes.STRING(500), allowNull: true },
    website: { type: DataTypes.STRING(500), allowNull: true },
    linkedinUrl: { type: DataTypes.STRING(500), allowNull: true },
    socialLinks: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonObject(this.getDataValue('socialLinks'), {}); },
    },
    profileImageUrl: { type: DataTypes.STRING(1000), allowNull: true },
    yearsExperience: { type: DataTypes.INTEGER, allowNull: true },
    bio: { type: DataTypes.STRING(1000), allowNull: true },
    businessDescription: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'approved' },
    planTier: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'free' },
  },
  {
    tableName: 'professionals',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Professional;
