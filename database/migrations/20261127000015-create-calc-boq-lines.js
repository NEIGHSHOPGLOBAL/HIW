import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('calc_boq_lines', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      project_id: { type: DataTypes.STRING(40), allowNull: false },
      room: { type: DataTypes.STRING(80), allowNull: true },
      item: { type: DataTypes.STRING(120), allowNull: false },
      spec: { type: DataTypes.STRING(255), allowNull: true },
      unit: { type: DataTypes.STRING(20), allowNull: true },
      qty: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      rate: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      source_tool: { type: DataTypes.STRING(30), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('calc_boq_lines');
  },
};
