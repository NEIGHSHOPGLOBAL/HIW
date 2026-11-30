import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) { await queryInterface.addColumn('furniture_products', 'description', { type: DataTypes.TEXT, allowNull: true, after: 'name' }); },
  async down(queryInterface) { await queryInterface.removeColumn('furniture_products', 'description'); },
};
