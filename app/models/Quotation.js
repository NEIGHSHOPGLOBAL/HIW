import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class Quotation extends Model {}

Quotation.init(
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    project_id: { type: DataTypes.STRING(40), allowNull: false },
    quote_no: { type: DataTypes.STRING(40), allowNull: false },
    firm_branding: DataTypes.JSON,
    discount_pct: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
    gst_pct: { type: DataTypes.DECIMAL(5, 2), defaultValue: 18 },
    stage_split: DataTypes.JSON,
    extra_items_total: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    valid_till: DataTypes.DATEONLY,
    pdf_asset_id: DataTypes.STRING(40),
    share_slug: DataTypes.STRING(64),
    status: { type: DataTypes.STRING(20), defaultValue: 'draft' },
  },
  { sequelize, tableName: 'quotations', modelName: 'Quotation' }
);

export default Quotation;
