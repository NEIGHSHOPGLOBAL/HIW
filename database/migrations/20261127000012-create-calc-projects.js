import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('calc_projects', {
      id: { type: DataTypes.STRING(40), primaryKey: true },
      owner_user_id: { type: DataTypes.INTEGER, allowNull: true },
      session_id: { type: DataTypes.STRING(64), allowNull: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      client_name: { type: DataTypes.STRING(120), allowNull: true },
      site: { type: DataTypes.STRING(255), allowNull: true },
      city: { type: DataTypes.STRING(60), allowNull: true },
      rate_card_id: { type: DataTypes.INTEGER, allowNull: true },
      design_job_id: { type: DataTypes.STRING(40), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'draft' },
      carpet_area: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('calc_projects');
  },
};
