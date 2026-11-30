import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('admin_settings', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
      maintenance_mode: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      maintenance_message: { type: DataTypes.STRING(500), allowNull: true },
      regenerate_daily_limit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10 },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('admin_settings');
  },
};
