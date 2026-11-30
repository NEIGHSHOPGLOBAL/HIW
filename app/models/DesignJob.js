import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class DesignJob extends Model {}

DesignJob.init(
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    session_id: DataTypes.STRING(64),
    user_id: DataTypes.INTEGER,
    room_photo_asset_id: { type: DataTypes.STRING(40), allowNull: false },
    room_map_asset_id: DataTypes.STRING(40),
    room_type: { type: DataTypes.STRING(20), allowNull: false },
    room_type_other: DataTypes.STRING(80),
    style_id: { type: DataTypes.STRING(20), allowNull: false },
    preferences: { type: DataTypes.JSON, allowNull: false },
    options: DataTypes.JSON,
    concept_count: { type: DataTypes.INTEGER, defaultValue: 4 },
    status: { type: DataTypes.STRING(20), defaultValue: 'queued' },
    progress: { type: DataTypes.INTEGER, defaultValue: 0 },
    room_structure: DataTypes.JSON,
    cost_inr: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    error_code: DataTypes.STRING(40),
    error_message: DataTypes.STRING(500),
    credits_reserved: { type: DataTypes.INTEGER, defaultValue: 0 },
    credits_consumed: { type: DataTypes.INTEGER, defaultValue: 0 },
    completed_at: DataTypes.DATE,
  },
  { sequelize, tableName: 'design_jobs', modelName: 'DesignJob' }
);

export default DesignJob;
