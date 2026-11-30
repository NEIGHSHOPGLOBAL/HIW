import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('affiliate_clicks', {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      furniture_product_id: { type: DataTypes.INTEGER, allowNull: false },
      affiliate: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      referrer: { type: DataTypes.STRING(500), allowNull: true },
      user_agent: { type: DataTypes.STRING(500), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('affiliate_clicks'); },
};
