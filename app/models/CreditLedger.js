import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CreditLedger extends Model {}

CreditLedger.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(30), allowNull: false },
    credits_added: { type: DataTypes.INTEGER, defaultValue: 0 },
    credits_consumed: { type: DataTypes.INTEGER, defaultValue: 0 },
    balance_after: { type: DataTypes.INTEGER, allowNull: false },
    design_job_id: DataTypes.STRING(40),
    payment_id: DataTypes.INTEGER,
    description: DataTypes.STRING(255),
  },
  { sequelize, tableName: 'credit_ledger', modelName: 'CreditLedger', createdAt: 'created_at', updatedAt: false }
);

export default CreditLedger;
