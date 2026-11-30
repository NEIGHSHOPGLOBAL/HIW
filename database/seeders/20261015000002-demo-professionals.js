/**
 * Seeder: Demo professionals — varied status/plan/city/specialization so the admin
 * panel's filters each have multiple matching results, and the public directory has
 * real listings to browse/search/filter.
 */

import bcrypt from 'bcryptjs';
import { sequelize } from '../../config/db.js';

const NAMES = [
  ['Priya Sharma', 'Studio Nine Interiors'],
  ['Arjun Mehta', 'Mehta Design Co.'],
  ['Maya Kapoor', 'Maya Spaces'],
  ['Rahul Nair', 'Nair & Sons Interiors'],
  ['Ananya Singh', 'Ananya Living'],
  ['Kabir Joshi', 'Kabir Studio'],
  ['Isha Verma', 'Verma Interiors'],
  ['Vikram Rao', 'Rao Design House'],
  ['Neha Gupta', 'Neha Gupta Design'],
  ['Aditya Bose', 'Bose & Co. Interiors'],
  ['Tara Menon', 'Menon Spaces'],
  ['Sahil Khanna', 'Khanna Design Studio'],
];
const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Kochi', 'Pune', 'Jaipur', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Kolkata', 'Chandigarh', 'Indore'];
const SPECIALIZATIONS = ['Residential', 'Commercial', 'Modular Kitchen', 'Full-home Turnkey', 'Luxury Villas', 'Office Interiors'];
const BIOS = [
  'Designs light-filled, functional homes for apartments and villas, with full-home turnkey delivery from concept to handover.',
  'Delivers commercial fit-outs for offices, retail stores and hospitality spaces, built to perform under real footfall and tight timelines.',
  'Specialises in modular kitchens and utility spaces engineered around how Indian families actually cook and store.',
  'Runs full-home turnkey projects — civil, electrical, carpentry and décor — under one accountable contract from drawing to move-in.',
  'Designs luxury villas and independent bungalows with bespoke furniture, curated material palettes and in-house execution.',
  'Designs offices and co-working spaces built for focus, collaboration and growth, managed end-to-end from fit-out to handover.',
];
const STATUSES = ['approved', 'approved', 'approved', 'approved', 'approved', 'approved', 'approved', 'pending', 'pending', 'rejected', 'approved', 'approved'];
const PLANS = ['free', 'free', 'pro', 'pro', 'premium', 'free', 'pro', 'free', 'free', 'free', 'premium', 'pro'];
const IMAGE_ROOT = '/uploads/professionals';
const PROFILE_IMAGES = [
  'showcase-living.jpg',
  'showcase-kitchen.webp',
  'showcase-bedroom.webp',
  'showcase-detail.webp',
  'showcase-office.webp',
  'showcase-wide.webp',
  'showcase-explore.webp',
  'showcase-firms.webp',
];

export default async function seed() {
  await sequelize.authenticate();
  const queryInterface = sequelize.getQueryInterface();

  const [existing] = await sequelize.query(
    "SELECT id FROM professionals WHERE email = 'priya.sharma@example.com' LIMIT 1"
  );
  if (existing.length) {
    // Keep already-seeded demo accounts useful when seeders are run again.
    // Older databases may have the rows but no profile images.
    for (let i = 0; i < NAMES.length; i += 1) {
      const email = `${NAMES[i][0].toLowerCase().replace(/\s+/g, '.')}@example.com`;
      await sequelize.query(
        'UPDATE professionals SET profile_image_url = ? WHERE email = ? AND (profile_image_url IS NULL OR profile_image_url = "")',
        { replacements: [`${IMAGE_ROOT}/${PROFILE_IMAGES[i % PROFILE_IMAGES.length]}`, email] }
      );
    }
    return;
  }

  const now = new Date();
  const passwordHash = await bcrypt.hash('Professional123!', 10);

  const rows = NAMES.map(([name, companyName], i) => {
    const createdDaysAgo = (i + 1) * 3;
    return {
      name,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      password_hash: passwordHash,
      phone: `98${String(10000000 + i * 137).slice(0, 8)}`,
      company_name: companyName,
      specialization: SPECIALIZATIONS[i % SPECIALIZATIONS.length],
      city: CITIES[i % CITIES.length],
      portfolio_url: `https://${companyName.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example.com`,
      profile_image_url: `${IMAGE_ROOT}/${PROFILE_IMAGES[i % PROFILE_IMAGES.length]}`,
      years_experience: 2 + (i % 10),
      bio: BIOS[i % SPECIALIZATIONS.length],
      status: STATUSES[i],
      plan_tier: PLANS[i],
      created_at: new Date(now.getTime() - createdDaysAgo * 24 * 60 * 60 * 1000),
      updated_at: now,
    };
  });

  await queryInterface.bulkInsert('professionals', rows);
}
