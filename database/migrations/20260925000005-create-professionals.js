/**
 * Migration: Create professionals table (Fix #5/#6 — professional directory + login).
 */

import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('professionals', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: { type: DataTypes.STRING(255), allowNull: false },
      email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
      password_hash: { type: DataTypes.STRING(255), allowNull: false },
      phone: { type: DataTypes.STRING(30), allowNull: true },
      company_name: { type: DataTypes.STRING(255), allowNull: true },
      specialization: { type: DataTypes.STRING(120), allowNull: true },
      city: { type: DataTypes.STRING(120), allowNull: true },
      portfolio_url: { type: DataTypes.STRING(500), allowNull: true },
      years_experience: { type: DataTypes.INTEGER, allowNull: true },
      bio: { type: DataTypes.STRING(1000), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'approved' },
      plan_tier: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'free' },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('professionals');
  },
};
