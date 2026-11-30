import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class RateCardItem extends Model {}

RateCardItem.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    rate_card_id: { type: DataTypes.INTEGER, allowNull: false },
    tool_key: { type: DataTypes.STRING(60), allowNull: false },
    label: { type: DataTypes.STRING(120), allowNull: false },
    unit: DataTypes.STRING(30),
    value: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    market_min: DataTypes.DECIMAL(12, 2),
    market_max: DataTypes.DECIMAL(12, 2),
  },
  { sequelize, tableName: 'rate_card_items', modelName: 'RateCardItem' }
);

export default RateCardItem;
