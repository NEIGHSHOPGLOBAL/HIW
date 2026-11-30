import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('users', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      phone: { type: DataTypes.STRING(20), allowNull: true, unique: true },
      email: { type: DataTypes.STRING(120), allowNull: true, unique: true },
      name: { type: DataTypes.STRING(120), allowNull: true },
      password_hash: { type: DataTypes.STRING(255), allowNull: true },
      role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'user' },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
      last_login_at: { type: DataTypes.DATE, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
