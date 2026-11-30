import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class Asset extends Model {}

Asset.init(
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    owner_user_id: DataTypes.INTEGER,
    session_id: DataTypes.STRING(64),
    type: { type: DataTypes.STRING(20), allowNull: false },
    url: { type: DataTypes.STRING(500), allowNull: false },
    mime: DataTypes.STRING(40),
    width: DataTypes.INTEGER,
    height: DataTypes.INTEGER,
    size: DataTypes.INTEGER,
    status: { type: DataTypes.STRING(20), defaultValue: 'active' },
  },
  { sequelize, tableName: 'assets', modelName: 'Asset' }
);

export default Asset;
