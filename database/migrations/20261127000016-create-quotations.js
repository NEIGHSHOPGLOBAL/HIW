import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('quotations', {
      id: { type: DataTypes.STRING(40), primaryKey: true },
      project_id: { type: DataTypes.STRING(40), allowNull: false },
      quote_no: { type: DataTypes.STRING(40), allowNull: false },
      firm_branding: { type: DataTypes.JSON, allowNull: true },
      discount_pct: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
      gst_pct: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 18 },
      stage_split: { type: DataTypes.JSON, allowNull: true },
      extra_items_total: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      valid_till: { type: DataTypes.DATEONLY, allowNull: true },
      pdf_asset_id: { type: DataTypes.STRING(40), allowNull: true },
      share_slug: { type: DataTypes.STRING(64), allowNull: true, unique: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'draft' },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('quotations');
  },
};
