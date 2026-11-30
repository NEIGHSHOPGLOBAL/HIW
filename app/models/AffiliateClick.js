import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

export default sequelize.define('AffiliateClick', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  furnitureProductId: { type: DataTypes.INTEGER, allowNull: false, field: 'furniture_product_id' },
  affiliate: { type: DataTypes.BOOLEAN, defaultValue: false },
  referrer: { type: DataTypes.STRING(500) },
  userAgent: { type: DataTypes.STRING(500), field: 'user_agent' },
  designJobId: { type: DataTypes.STRING(40), allowNull: true, field: 'design_job_id' },
  sessionId: { type: DataTypes.STRING(64), allowNull: true, field: 'session_id' },
  // Set manually by an admin after checking the affiliate network's own
  // dashboard — see migration 20261024000006 for why this can't be automated.
  conversionStatus: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unknown', field: 'conversion_status' },
  conversionNotes: { type: DataTypes.STRING(500), allowNull: true, field: 'conversion_notes' },
  conversionCheckedAt: { type: DataTypes.DATE, allowNull: true, field: 'conversion_checked_at' },
  createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
}, { tableName: 'affiliate_clicks', timestamps: false });
