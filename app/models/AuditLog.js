import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class AuditLog extends Model {}

AuditLog.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    actor_id: DataTypes.INTEGER,
    action: { type: DataTypes.STRING(60), allowNull: false },
    entity: { type: DataTypes.STRING(60), allowNull: false },
    entity_id: DataTypes.STRING(60),
    before: DataTypes.JSON,
    after: DataTypes.JSON,
    ip: DataTypes.STRING(64),
  },
  { sequelize, tableName: 'audit_logs', modelName: 'AuditLog' }
);

export default AuditLog;
