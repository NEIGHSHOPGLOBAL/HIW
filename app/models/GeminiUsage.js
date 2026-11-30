import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class GeminiUsage extends Model {}

GeminiUsage.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    job_id: { type: DataTypes.STRING(40), allowNull: false },
    kind: { type: DataTypes.STRING(20), allowNull: false },
    model: { type: DataTypes.STRING(60), allowNull: false },
    tokens_in: DataTypes.INTEGER,
    tokens_out: DataTypes.INTEGER,
    images: { type: DataTypes.INTEGER, defaultValue: 0 },
    cost_inr: { type: DataTypes.DECIMAL(10, 4), defaultValue: 0 },
    latency_ms: DataTypes.INTEGER,
    ok: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { sequelize, tableName: 'gemini_usage', modelName: 'GeminiUsage' }
);

export default GeminiUsage;
