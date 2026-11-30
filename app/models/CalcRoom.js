import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class CalcRoom extends Model {}

CalcRoom.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    project_id: { type: DataTypes.STRING(40), allowNull: false },
    name: { type: DataTypes.STRING(80), allowNull: false },
    length: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    breadth: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    height: { type: DataTypes.DECIMAL(8, 2), defaultValue: 10 },
    doors: { type: DataTypes.INTEGER, defaultValue: 0 },
    windows: { type: DataTypes.INTEGER, defaultValue: 0 },
    sort: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, tableName: 'calc_rooms', modelName: 'CalcRoom' }
);

export default CalcRoom;
