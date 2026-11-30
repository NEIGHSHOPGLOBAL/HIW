import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('design_jobs', {
      id: { type: DataTypes.STRING(40), primaryKey: true },
      session_id: { type: DataTypes.STRING(64), allowNull: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      room_photo_asset_id: { type: DataTypes.STRING(40), allowNull: false },
      room_map_asset_id: { type: DataTypes.STRING(40), allowNull: true },
      room_type: { type: DataTypes.STRING(20), allowNull: false },
      room_type_other: { type: DataTypes.STRING(80), allowNull: true },
      style_id: { type: DataTypes.STRING(20), allowNull: false },
      preferences: { type: DataTypes.JSON, allowNull: false },
      options: { type: DataTypes.JSON, allowNull: true },
      concept_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 4 },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'queued' },
      progress: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      room_structure: { type: DataTypes.JSON, allowNull: true },
      cost_inr: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      error_code: { type: DataTypes.STRING(40), allowNull: true },
      error_message: { type: DataTypes.STRING(500), allowNull: true },
      completed_at: { type: DataTypes.DATE, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('design_jobs');
  },
};
