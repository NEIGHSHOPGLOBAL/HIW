/**
 * Migration: extend professionals with Partner Segment fields (partner.md §2).
 */

import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('professionals', 'website', { type: DataTypes.STRING(500), allowNull: true, after: 'portfolio_url' });
    await queryInterface.addColumn('professionals', 'linkedin_url', { type: DataTypes.STRING(500), allowNull: true, after: 'website' });
    await queryInterface.addColumn('professionals', 'social_links', { type: DataTypes.JSON, allowNull: true, after: 'linkedin_url' });
    await queryInterface.addColumn('professionals', 'business_description', { type: DataTypes.TEXT, allowNull: true, after: 'bio' });
    await queryInterface.addColumn('professionals', 'state', { type: DataTypes.STRING(120), allowNull: true, after: 'city' });
    await queryInterface.addColumn('professionals', 'categories', { type: DataTypes.JSON, allowNull: true, after: 'specialization' });
    await queryInterface.addColumn('professionals', 'service_areas', { type: DataTypes.JSON, allowNull: true, after: 'state' });
  },
  async down(queryInterface) {
    for (const col of ['website', 'linkedin_url', 'social_links', 'business_description', 'state', 'categories', 'service_areas']) {
      await queryInterface.removeColumn('professionals', col);
    }
  },
};
