import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('credit_payments', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      order_id: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      package_id: { type: DataTypes.INTEGER, allowNull: false },
      amount: { type: DataTypes.INTEGER, allowNull: false },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending' },
      mock_payment_id: { type: DataTypes.STRING(60), allowNull: true },
      failure_reason: { type: DataTypes.STRING(255), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      completed_at: { type: DataTypes.DATE, allowNull: true },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('credit_payments');
  },
};
