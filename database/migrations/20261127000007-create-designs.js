import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('designs', {
      id: { type: DataTypes.STRING(40), primaryKey: true },
      job_id: { type: DataTypes.STRING(40), allowNull: false },
      parent_design_id: { type: DataTypes.STRING(40), allowNull: true },
      title: { type: DataTypes.STRING(120), allowNull: false },
      badge: { type: DataTypes.STRING(40), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      image_asset_id: { type: DataTypes.STRING(40), allowNull: true },
      colors: { type: DataTypes.JSON, allowNull: true },
      shopping_list: { type: DataTypes.JSON, allowNull: true },
      is_favourite: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      share_slug: { type: DataTypes.STRING(64), allowNull: true, unique: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'completed' },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('designs');
  },
};
