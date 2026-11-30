import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class Design extends Model {}

Design.init(
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    job_id: { type: DataTypes.STRING(40), allowNull: false },
    parent_design_id: DataTypes.STRING(40),
    title: { type: DataTypes.STRING(120), allowNull: false },
    badge: DataTypes.STRING(40),
    description: DataTypes.TEXT,
    image_asset_id: DataTypes.STRING(40),
    colors: DataTypes.JSON,
    shopping_list: DataTypes.JSON,
    product_references: DataTypes.JSON,
    cost_estimate: DataTypes.JSON,
    is_favourite: { type: DataTypes.BOOLEAN, defaultValue: false },
    share_slug: DataTypes.STRING(64),
    status: { type: DataTypes.STRING(20), defaultValue: 'completed' },
  },
  { sequelize, tableName: 'designs', modelName: 'Design' }
);

export default Design;
