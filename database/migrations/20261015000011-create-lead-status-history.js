import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('lead_status_history', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      lead_id: { type: DataTypes.INTEGER, allowNull: false },
      from_status: { type: DataTypes.STRING(20), allowNull: true },
      to_status: { type: DataTypes.STRING(20), allowNull: false },
      changed_by_admin_id: { type: DataTypes.INTEGER, allowNull: true },
      changed_by_professional_id: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('lead_status_history'); },
};
