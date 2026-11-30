/**
 * Migration: Create products table — the "Shop the Look" catalog, previously a hardcoded
 * JS array (app/support/productCatalog.js). Admin-manageable from here on.
 */

import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('products', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      category: { type: DataTypes.STRING(60), allowNull: false },
      name: { type: DataTypes.STRING(255), allowNull: false },
      description: { type: DataTypes.STRING(1000), allowNull: true },
      price: { type: DataTypes.INTEGER, allowNull: false },
      material: { type: DataTypes.STRING(40), allowNull: true },
      image_url: { type: DataTypes.STRING(1000), allowNull: true },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('products');
  },
};
