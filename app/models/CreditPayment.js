import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CreditPayment extends Model {}

CreditPayment.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_id: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    package_id: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    currency: { type: DataTypes.STRING(10), defaultValue: 'INR' },
    status: { type: DataTypes.STRING(20), defaultValue: 'pending' },
    mock_payment_id: DataTypes.STRING(60),
    failure_reason: DataTypes.STRING(255),
    completed_at: DataTypes.DATE,
  },
  { sequelize, tableName: 'credit_payments', modelName: 'CreditPayment', createdAt: 'created_at', updatedAt: false }
);

export default CreditPayment;
