import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const DirectoryRankingConfig = sequelize.define(
  'DirectoryRankingConfig',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    locationWeight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
    categoryWeight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 25 },
    completenessWeight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
    verificationWeight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
    experienceWeight: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10 },
  },
  { tableName: 'directory_ranking_config', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default DirectoryRankingConfig;
