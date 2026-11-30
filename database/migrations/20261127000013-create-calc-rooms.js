import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('calc_rooms', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      project_id: { type: DataTypes.STRING(40), allowNull: false },
      name: { type: DataTypes.STRING(80), allowNull: false },
      length: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
      breadth: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
      height: { type: DataTypes.DECIMAL(8, 2), allowNull: false, defaultValue: 10 },
      doors: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      windows: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      sort: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('calc_rooms');
  },
};
