import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    // DesignJob's primary key is a string ("job_...", see app/models/DesignJob.js), not an int.
    await queryInterface.addColumn('affiliate_clicks', 'design_job_id', { type: DataTypes.STRING(40), allowNull: true });
    await queryInterface.addColumn('affiliate_clicks', 'session_id', { type: DataTypes.STRING(64), allowNull: true });
    // Automated conversion checking isn't possible server-side: INRDeals/the
    // affiliate network issues its own click_id only after the browser leaves
    // our domain, so we never see it. This is set manually by an admin after
    // checking the affiliate network's own dashboard.
    await queryInterface.addColumn('affiliate_clicks', 'conversion_status', { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unknown' });
    await queryInterface.addColumn('affiliate_clicks', 'conversion_notes', { type: DataTypes.STRING(500), allowNull: true });
    await queryInterface.addColumn('affiliate_clicks', 'conversion_checked_at', { type: DataTypes.DATE, allowNull: true });
    await queryInterface.addIndex('affiliate_clicks', ['design_job_id']);
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('affiliate_clicks', 'design_job_id');
    await queryInterface.removeColumn('affiliate_clicks', 'session_id');
    await queryInterface.removeColumn('affiliate_clicks', 'conversion_status');
    await queryInterface.removeColumn('affiliate_clicks', 'conversion_notes');
    await queryInterface.removeColumn('affiliate_clicks', 'conversion_checked_at');
  },
};
