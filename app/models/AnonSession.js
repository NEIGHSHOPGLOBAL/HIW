import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class AnonSession extends Model {}

AnonSession.init(
  {
    session_id: { type: DataTypes.STRING(64), primaryKey: true },
    user_id: DataTypes.INTEGER,
    first_seen: { type: DataTypes.DATE, allowNull: false },
    utm_source: DataTypes.STRING(80),
    utm_medium: DataTypes.STRING(80),
    utm_campaign: DataTypes.STRING(80),
    ip_hash: DataTypes.STRING(64),
  },
  { sequelize, tableName: 'anon_sessions', modelName: 'AnonSession' }
);

export default AnonSession;
