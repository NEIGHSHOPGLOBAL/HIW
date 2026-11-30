import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/db.js';

export class SavedProfessional extends Model {}

SavedProfessional.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    professional_id: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, tableName: 'saved_professionals', modelName: 'SavedProfessional', createdAt: 'created_at', updatedAt: false }
);

export default SavedProfessional;
