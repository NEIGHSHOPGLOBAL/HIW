import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const ProfessionalPortfolioItem = sequelize.define(
  'ProfessionalPortfolioItem',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    professionalId: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.STRING(1000), allowNull: true },
    imageUrl: { type: DataTypes.STRING(1000), allowNull: true },
    projectUrl: { type: DataTypes.STRING(500), allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'professional_portfolio_items', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default ProfessionalPortfolioItem;
