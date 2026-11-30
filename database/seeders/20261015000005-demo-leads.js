/**
 * Seeder: Demo leads — mixed source/status/assignment so every admin filter state
 * (and the professional dashboard's lead inbox) has a result.
 */

import { sequelize } from '../../config/db.js';

const NAMES = [
  'Riya Gupta', 'Vikram Shah', 'Nandini Rao', 'Sahil Jain', 'Tara Menon', 'Aditya Bose',
  'Kritika Malhotra', 'Rohan Desai', 'Simran Kaur', 'Varun Pillai', 'Pooja Reddy', 'Yash Agarwal',
  'Divya Nambiar', 'Karan Oberoi', 'Lavanya Iyer', 'Rishabh Mathur', 'Shreya Pandey', 'Nikhil Chawla',
  'Anushka Bhatt', 'Manav Trivedi',
];
const SOURCES = ['studio_opt_in', 'profile_inquiry'];
const STATUSES = ['new', 'contacted', 'new', 'closed', 'archived', 'new', 'contacted'];

export default async function seed() {
  await sequelize.authenticate();
  const queryInterface = sequelize.getQueryInterface();

  const [existing] = await sequelize.query("SELECT id FROM leads WHERE email = 'riya.gupta@example.com' LIMIT 1");
  if (existing.length) return;

  const professionals = await sequelize.query('SELECT id FROM professionals ORDER BY id ASC', { type: sequelize.QueryTypes.SELECT });
  const completedJobs = await sequelize.query(
    "SELECT id FROM design_jobs WHERE status = 'completed' ORDER BY created_at DESC LIMIT 8",
    { type: sequelize.QueryTypes.SELECT }
  ).catch(() => []);

  const now = new Date();
  const rows = NAMES.map((name, i) => {
    const source = SOURCES[i % SOURCES.length];
    const assigned = i % 3 !== 0 && professionals.length; // ~2/3 assigned
    const professionalId = assigned ? professionals[i % professionals.length].id : null;
    const relatedDesignJobId = source === 'studio_opt_in' && completedJobs.length ? completedJobs[i % completedJobs.length].id : null;
    const createdAt = new Date(now.getTime() - (i + 1) * 9 * 60 * 60 * 1000); // staggered, some >48h old
    const slug = name.toLowerCase().replace(/\s+/g, '.');

    return {
      professional_id: professionalId,
      source,
      name,
      email: `${slug}@example.com`,
      phone: `97${String(20000000 + i * 211).slice(0, 8)}`,
      message: source === 'studio_opt_in'
        ? `Loved the AI concept — would like a professional to help execute it.`
        : `Interested in working with you on a full home interior project.`,
      related_design_job_id: relatedDesignJobId,
      status: STATUSES[i % STATUSES.length],
      created_at: createdAt,
      updated_at: createdAt,
    };
  });

  await queryInterface.bulkInsert('leads', rows);
}
