import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class DesignItem extends Model {}

DesignItem.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    design_id: { type: DataTypes.STRING(40), allowNull: false },
    name: { type: DataTypes.STRING(120), allowNull: false },
    category: DataTypes.STRING(60),
    qty: { type: DataTypes.INTEGER, defaultValue: 1 },
    est_price: DataTypes.DECIMAL(10, 2),
    matched_product_id: DataTypes.INTEGER,
  },
  { sequelize, tableName: 'design_items', modelName: 'DesignItem' }
);

export default DesignItem;
