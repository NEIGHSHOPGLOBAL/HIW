import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('lead_notes', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      lead_id: { type: DataTypes.INTEGER, allowNull: false },
      professional_id: { type: DataTypes.INTEGER, allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      noted_on: { type: DataTypes.DATEONLY, allowNull: false },
      follow_up_on: { type: DataTypes.DATEONLY, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex('lead_notes', ['lead_id', 'noted_on']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lead_notes');
  },
};
