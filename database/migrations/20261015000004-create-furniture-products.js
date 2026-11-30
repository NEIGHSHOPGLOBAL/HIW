import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('furniture_products', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(255), allowNull: false },
      category: { type: DataTypes.STRING(100), allowNull: true },
      color: { type: DataTypes.STRING(100), allowNull: true },
      material: { type: DataTypes.STRING(100), allowNull: true },
      style: { type: DataTypes.STRING(100), allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      image_url: { type: DataTypes.TEXT, allowNull: true },
      product_url: { type: DataTypes.TEXT, allowNull: false },
      affiliate_url: { type: DataTypes.TEXT, allowNull: true },
      merchant: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Pepperfry' },
      source: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'manual' },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      last_synced_at: { type: DataTypes.DATE, allowNull: true },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('furniture_products'); },
};
