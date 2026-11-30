import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('professional_portfolio_items', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      professional_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(255), allowNull: false },
      description: { type: DataTypes.STRING(1000), allowNull: true },
      image_url: { type: DataTypes.STRING(1000), allowNull: true },
      project_url: { type: DataTypes.STRING(500), allowNull: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('professional_portfolio_items'); },
};
