import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('credit_ledger', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      type: { type: DataTypes.STRING(30), allowNull: false },
      credits_added: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      credits_consumed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      balance_after: { type: DataTypes.INTEGER, allowNull: false },
      design_job_id: { type: DataTypes.STRING(40), allowNull: true },
      payment_id: { type: DataTypes.INTEGER, allowNull: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('credit_ledger');
  },
};
