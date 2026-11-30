/**
 * Data fix: lead.status moves from {new,contacted,won,lost} to the spec'd
 * {new,contacted,in_discussion,closed,archived} (partner.md §8). Existing rows:
 * won -> closed (deal won = closed-won), lost -> archived.
 */
export default {
  async up(queryInterface) {
    const Sequelize = queryInterface.sequelize;
    await Sequelize.query("UPDATE leads SET status = 'closed' WHERE status = 'won'");
    await Sequelize.query("UPDATE leads SET status = 'archived' WHERE status = 'lost'");
  },
  async down(queryInterface) {
    const Sequelize = queryInterface.sequelize;
    await Sequelize.query("UPDATE leads SET status = 'won' WHERE status = 'closed'");
    await Sequelize.query("UPDATE leads SET status = 'lost' WHERE status = 'archived'");
  },
};
