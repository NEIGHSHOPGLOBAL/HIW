import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const LeadNote = sequelize.define(
  'LeadNote',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    leadId: { type: DataTypes.INTEGER, allowNull: false },
    professionalId: { type: DataTypes.INTEGER, allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    notedOn: { type: DataTypes.DATEONLY, allowNull: false },
    followUpOn: { type: DataTypes.DATEONLY, allowNull: true },
  },
  {
    tableName: 'lead_notes',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default LeadNote;
