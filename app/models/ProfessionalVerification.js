import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';
import { parseJsonArray, parseJsonObject } from '../support/json.js';

/** Statuses per partner.md §4. */
export const VERIFICATION_STATUSES = ['not_verified', 'pending', 'ai_review_completed', 'manually_verified', 'needs_review'];

const ProfessionalVerification = sequelize.define(
  'ProfessionalVerification',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    professionalId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'not_verified' },
    aiScore: { type: DataTypes.INTEGER, allowNull: true },
    aiSummary: { type: DataTypes.TEXT, allowNull: true },
    evidence: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonArray(this.getDataValue('evidence'), []); },
    },
    flags: {
      type: DataTypes.JSON,
      allowNull: true,
      get() { return parseJsonArray(this.getDataValue('flags'), []); },
    },
    reviewedByAdminId: { type: DataTypes.INTEGER, allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: 'professional_verifications', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default ProfessionalVerification;
