import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class Setting extends Model {}

Setting.init(
  {
    key: { type: DataTypes.STRING(80), primaryKey: true },
    value: DataTypes.JSON,
    updated_by: DataTypes.INTEGER,
  },
  { sequelize, tableName: 'settings', modelName: 'Setting' }
);

export class FeatureFlag extends Model {}

FeatureFlag.init(
  {
    key: { type: DataTypes.STRING(80), primaryKey: true },
    enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    rollout_pct: { type: DataTypes.INTEGER, defaultValue: 100 },
    audience: DataTypes.JSON,
  },
  { sequelize, tableName: 'feature_flags', modelName: 'FeatureFlag' }
);

export default Setting;
