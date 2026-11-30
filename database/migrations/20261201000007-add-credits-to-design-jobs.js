import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('design_jobs', 'credits_reserved', { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addColumn('design_jobs', 'credits_consumed', { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('design_jobs', 'credits_reserved');
    await queryInterface.removeColumn('design_jobs', 'credits_consumed');
  },
};
