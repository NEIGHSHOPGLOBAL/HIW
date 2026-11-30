import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('professional_credentials', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      professional_id: { type: DataTypes.INTEGER, allowNull: false },
      type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'certification' },
      title: { type: DataTypes.STRING(255), allowNull: false },
      issuer: { type: DataTypes.STRING(255), allowNull: true },
      credential_url: { type: DataTypes.STRING(500), allowNull: true },
      issued_year: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('professional_credentials'); },
};
