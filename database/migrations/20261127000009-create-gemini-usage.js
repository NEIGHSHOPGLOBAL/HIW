import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('gemini_usage', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      job_id: { type: DataTypes.STRING(40), allowNull: false },
      kind: { type: DataTypes.STRING(20), allowNull: false },
      model: { type: DataTypes.STRING(60), allowNull: false },
      tokens_in: { type: DataTypes.INTEGER, allowNull: true },
      tokens_out: { type: DataTypes.INTEGER, allowNull: true },
      images: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      cost_inr: { type: DataTypes.DECIMAL(10, 4), allowNull: false, defaultValue: 0 },
      latency_ms: { type: DataTypes.INTEGER, allowNull: true },
      ok: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('gemini_usage');
  },
};
