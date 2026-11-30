import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CalcProject extends Model {}

CalcProject.init(
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    owner_user_id: DataTypes.INTEGER,
    session_id: DataTypes.STRING(64),
    name: { type: DataTypes.STRING(120), allowNull: false },
    client_name: DataTypes.STRING(120),
    site: DataTypes.STRING(255),
    city: DataTypes.STRING(60),
    rate_card_id: DataTypes.INTEGER,
    design_job_id: DataTypes.STRING(40),
    status: { type: DataTypes.STRING(20), defaultValue: 'draft' },
    carpet_area: DataTypes.DECIMAL(10, 2),
  },
  { sequelize, tableName: 'calc_projects', modelName: 'CalcProject' }
);

export default CalcProject;
