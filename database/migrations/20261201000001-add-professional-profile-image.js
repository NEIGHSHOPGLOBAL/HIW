import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.addColumn('professionals', 'profile_image_url', {
      type: DataTypes.STRING(1000),
      allowNull: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('professionals', 'profile_image_url');
  },
};
