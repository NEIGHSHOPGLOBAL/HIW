/**
 * Lead Model — inbound leads for professionals, from studio opt-ins or profile inquiries.
 */

import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Lead = sequelize.define(
  'Lead',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    professionalId: { type: DataTypes.INTEGER, allowNull: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    source: { type: DataTypes.STRING(30), allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    message: { type: DataTypes.STRING(1000), allowNull: true },
    relatedDesignJobId: { type: DataTypes.STRING(40), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'new' },
  },
  {
    tableName: 'leads',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Lead;
