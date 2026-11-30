/**
 * Single-row config (same pattern as admin_settings) — relevance weights the
 * directory ranking formula reads at query time (partner.md §7).
 */
import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('directory_ranking_config', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      location_weight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
      category_weight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
      completeness_weight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
      verification_weight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
      experience_weight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10 },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('directory_ranking_config'); },
};
