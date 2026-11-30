import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const FurnitureProduct = sequelize.define('FurnitureProduct', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  description: DataTypes.TEXT,
  category: DataTypes.STRING(100),
  color: DataTypes.STRING(100),
  material: DataTypes.STRING(100),
  style: DataTypes.STRING(100),
  price: DataTypes.DECIMAL(10, 2),
  imageUrl: { type: DataTypes.TEXT, field: 'image_url' },
  productUrl: { type: DataTypes.TEXT, allowNull: false, field: 'product_url' },
  affiliateUrl: { type: DataTypes.TEXT, field: 'affiliate_url' },
  merchant: { type: DataTypes.STRING(100), defaultValue: 'Pepperfry' },
  source: { type: DataTypes.STRING(30), defaultValue: 'manual' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  lastSyncedAt: { type: DataTypes.DATE, field: 'last_synced_at' },
}, { tableName: 'furniture_products', timestamps: false });

export default FurnitureProduct;
