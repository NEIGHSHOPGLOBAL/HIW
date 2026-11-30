import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const LeadStatusHistory = sequelize.define(
  'LeadStatusHistory',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    leadId: { type: DataTypes.INTEGER, allowNull: false },
    fromStatus: { type: DataTypes.STRING(20), allowNull: true },
    toStatus: { type: DataTypes.STRING(20), allowNull: false },
    changedByAdminId: { type: DataTypes.INTEGER, allowNull: true },
    changedByProfessionalId: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'lead_status_history', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: false }
);

export default LeadStatusHistory;
