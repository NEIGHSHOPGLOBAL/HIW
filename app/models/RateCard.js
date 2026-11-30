import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class RateCard extends Model {}

RateCard.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    owner_type: { type: DataTypes.STRING(10), defaultValue: 'global' },
    owner_id: DataTypes.INTEGER,
    city: { type: DataTypes.STRING(60), allowNull: false },
    name: { type: DataTypes.STRING(120), allowNull: false },
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    status: { type: DataTypes.STRING(20), defaultValue: 'draft' },
    effective_from: DataTypes.DATEONLY,
  },
  { sequelize, tableName: 'rate_cards', modelName: 'RateCard' }
);

export default RateCard;
