/**
 * One row per professional, reflecting current verification state. Evidence is
 * stored inline as JSON (per-field submitted-vs-assessed notes) rather than a
 * separate table — see partner.md §4 for why this was consolidated.
 */
import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('professional_verifications', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      professional_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'not_verified' },
      ai_score: { type: DataTypes.INTEGER, allowNull: true },
      ai_summary: { type: DataTypes.TEXT, allowNull: true },
      evidence: { type: DataTypes.JSON, allowNull: true },
      flags: { type: DataTypes.JSON, allowNull: true },
      reviewed_by_admin_id: { type: DataTypes.INTEGER, allowNull: true },
      reviewed_at: { type: DataTypes.DATE, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('professional_verifications'); },
};
