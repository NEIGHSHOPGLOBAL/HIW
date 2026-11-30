import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('design_items', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      design_id: { type: DataTypes.STRING(40), allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      category: { type: DataTypes.STRING(60), allowNull: true },
      qty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      est_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      matched_product_id: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('design_items');
  },
};
