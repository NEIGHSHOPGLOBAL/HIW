import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('anon_sessions', {
      session_id: { type: DataTypes.STRING(64), primaryKey: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      first_seen: { type: DataTypes.DATE, allowNull: false },
      utm_source: { type: DataTypes.STRING(80), allowNull: true },
      utm_medium: { type: DataTypes.STRING(80), allowNull: true },
      utm_campaign: { type: DataTypes.STRING(80), allowNull: true },
      ip_hash: { type: DataTypes.STRING(64), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('anon_sessions');
  },
};
