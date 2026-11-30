import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('assets', {
      id: { type: DataTypes.STRING(40), primaryKey: true },
      owner_user_id: { type: DataTypes.INTEGER, allowNull: true },
      session_id: { type: DataTypes.STRING(64), allowNull: true },
      type: { type: DataTypes.STRING(20), allowNull: false },
      url: { type: DataTypes.STRING(500), allowNull: false },
      mime: { type: DataTypes.STRING(40), allowNull: true },
      width: { type: DataTypes.INTEGER, allowNull: true },
      height: { type: DataTypes.INTEGER, allowNull: true },
      size: { type: DataTypes.INTEGER, allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('assets');
  },
};
