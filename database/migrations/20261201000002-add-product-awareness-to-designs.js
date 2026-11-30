import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('designs', 'product_references', { type: DataTypes.JSON, allowNull: true, after: 'shopping_list' });
    await queryInterface.addColumn('designs', 'cost_estimate', { type: DataTypes.JSON, allowNull: true, after: 'product_references' });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('designs', 'cost_estimate');
    await queryInterface.removeColumn('designs', 'product_references');
  },
};
