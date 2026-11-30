import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CalcToolData extends Model {}

CalcToolData.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    project_id: { type: DataTypes.STRING(40), allowNull: false },
    tool_key: { type: DataTypes.STRING(30), allowNull: false },
    inputs: { type: DataTypes.JSON, allowNull: false },
    results: DataTypes.JSON,
  },
  { sequelize, tableName: 'calc_tool_data', modelName: 'CalcToolData' }
);

export default CalcToolData;
