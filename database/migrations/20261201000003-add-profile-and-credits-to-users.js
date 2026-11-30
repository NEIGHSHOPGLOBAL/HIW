import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('users', 'city', { type: DataTypes.STRING(80), allowNull: true });
    await queryInterface.addColumn('users', 'user_type', { type: DataTypes.STRING(20), allowNull: true });
    await queryInterface.addColumn('users', 'credit_balance', { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addColumn('users', 'free_credits_granted_at', { type: DataTypes.DATE, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'city');
    await queryInterface.removeColumn('users', 'user_type');
    await queryInterface.removeColumn('users', 'credit_balance');
    await queryInterface.removeColumn('users', 'free_credits_granted_at');
  },
};
