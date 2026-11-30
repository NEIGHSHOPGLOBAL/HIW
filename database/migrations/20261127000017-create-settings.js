import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('settings', {
      key: { type: DataTypes.STRING(80), primaryKey: true },
      value: { type: DataTypes.JSON, allowNull: true },
      updated_by: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });

    await queryInterface.createTable('feature_flags', {
      key: { type: DataTypes.STRING(80), primaryKey: true },
      enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      rollout_pct: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100 },
      audience: { type: DataTypes.JSON, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('feature_flags');
    await queryInterface.dropTable('settings');
  },
};
