import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class OtpCode extends Model {}

OtpCode.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    code_hash: { type: DataTypes.STRING(255), allowNull: false },
    attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    verified_at: DataTypes.DATE,
    expires_at: { type: DataTypes.DATE, allowNull: false },
  },
  { sequelize, tableName: 'otp_codes', modelName: 'OtpCode' }
);

export default OtpCode;
