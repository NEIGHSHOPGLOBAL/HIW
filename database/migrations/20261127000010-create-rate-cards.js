import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('rate_cards', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      owner_type: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'global' },
      owner_id: { type: DataTypes.INTEGER, allowNull: true },
      city: { type: DataTypes.STRING(60), allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'draft' },
      effective_from: { type: DataTypes.DATEONLY, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('rate_cards');
  },
};
