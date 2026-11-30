import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const ProfessionalCredential = sequelize.define(
  'ProfessionalCredential',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    professionalId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'certification' },
    title: { type: DataTypes.STRING(255), allowNull: false },
    issuer: { type: DataTypes.STRING(255), allowNull: true },
    credentialUrl: { type: DataTypes.STRING(500), allowNull: true },
    issuedYear: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'professional_credentials', timestamps: true, underscored: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default ProfessionalCredential;
