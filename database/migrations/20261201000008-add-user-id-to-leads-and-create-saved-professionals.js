import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('leads', 'user_id', { type: DataTypes.INTEGER, allowNull: true });

    await queryInterface.createTable('saved_professionals', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      professional_id: { type: DataTypes.INTEGER, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('saved_professionals', {
      fields: ['user_id', 'professional_id'],
      type: 'unique',
      name: 'saved_professionals_user_professional_unique',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('saved_professionals');
    await queryInterface.removeColumn('leads', 'user_id');
  },
};
