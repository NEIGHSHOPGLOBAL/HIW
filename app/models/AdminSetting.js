/**
 * AdminSetting — singleton row (id=1) holding runtime config editable from the
 * Super Admin panel's Settings page, without a deploy. Distinct from the generic
 * Setting/FeatureFlag key-value store (that's for other feature flags, not this).
 */

import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class AdminSetting extends Model {}

AdminSetting.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false },
    maintenance_mode: { type: DataTypes.BOOLEAN, defaultValue: false },
    maintenance_message: DataTypes.STRING(500),
    regenerate_daily_limit: { type: DataTypes.INTEGER, defaultValue: 10 },
  },
  { sequelize, tableName: 'admin_settings', modelName: 'AdminSetting' }
);

export default AdminSetting;
