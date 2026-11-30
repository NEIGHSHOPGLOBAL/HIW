/**
 * Migration: Create leads table (Fix #6 — professional dashboard leads).
 */

import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('leads', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      professional_id: { type: DataTypes.INTEGER, allowNull: true },
      source: { type: DataTypes.STRING(30), allowNull: false },
      name: { type: DataTypes.STRING(255), allowNull: false },
      email: { type: DataTypes.STRING(255), allowNull: false },
      phone: { type: DataTypes.STRING(30), allowNull: true },
      message: { type: DataTypes.STRING(1000), allowNull: true },
      related_design_job_id: { type: DataTypes.STRING(40), allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'new' },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('leads');
  },
};
