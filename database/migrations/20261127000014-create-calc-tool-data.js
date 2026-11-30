import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('calc_tool_data', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      project_id: { type: DataTypes.STRING(40), allowNull: false },
      tool_key: { type: DataTypes.STRING(30), allowNull: false },
      inputs: { type: DataTypes.JSON, allowNull: false },
      results: { type: DataTypes.JSON, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('calc_tool_data', ['project_id', 'tool_key'], { unique: true, name: 'calc_tool_data_project_tool_unique' });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('calc_tool_data');
  },
};
