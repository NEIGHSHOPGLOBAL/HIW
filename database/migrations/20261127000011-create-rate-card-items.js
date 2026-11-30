import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('rate_card_items', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      rate_card_id: { type: DataTypes.INTEGER, allowNull: false },
      tool_key: { type: DataTypes.STRING(60), allowNull: false },
      label: { type: DataTypes.STRING(120), allowNull: false },
      unit: { type: DataTypes.STRING(30), allowNull: true },
      value: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      market_min: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
      market_max: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('rate_card_items');
  },
};
