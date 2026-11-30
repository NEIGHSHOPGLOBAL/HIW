import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CalcBoqLine extends Model {}

CalcBoqLine.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    project_id: { type: DataTypes.STRING(40), allowNull: false },
    room: DataTypes.STRING(80),
    item: { type: DataTypes.STRING(120), allowNull: false },
    spec: DataTypes.STRING(255),
    unit: DataTypes.STRING(20),
    qty: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    rate: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    source_tool: DataTypes.STRING(30),
  },
  { sequelize, tableName: 'calc_boq_lines', modelName: 'CalcBoqLine' }
);

export default CalcBoqLine;
