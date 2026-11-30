/**
 * Mock-paywall transaction log (partner.md §10). Shaped like a real payment
 * record (gatewayRef/status) on purpose — swapping the mock charge step in
 * ProfessionalPlanService for a real Razorpay order is a same-shape change.
 */
import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('professional_plan_purchases', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      professional_id: { type: DataTypes.INTEGER, allowNull: false },
      plan_id: { type: DataTypes.INTEGER, allowNull: false },
      amount_inr: { type: DataTypes.INTEGER, allowNull: false },
      gateway: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'mock' },
      gateway_ref: { type: DataTypes.STRING(100), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'mock_paid' },
      created_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('professional_plan_purchases'); },
};
