/**
 * Product Model — catalog item used for "Shop the Look" matching + admin catalog management.
 */

import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const Product = sequelize.define(
  'Product',
  {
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
    imageUrl: { type: DataTypes.STRING(1000), allowNull: true },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    tableName: 'products',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Product;
