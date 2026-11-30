/**
 * Seeder: Partner Segment demo data (partner.md) — listing plan catalog,
 * extended profile fields + portfolio/credentials/verification states for the
 * existing demo professionals (across all 5 verification statuses so every
 * admin/dashboard state is testable), a few lead status updates to exercise
 * the new `in_discussion` state, and one easy-to-remember demo login.
 */

import bcrypt from 'bcryptjs';
import { sequelize } from '../../config/db.js';

const PLANS = [
  { key: 'free', name: 'Free', price_inr: 0, billing_period: 'month', features: JSON.stringify(['Public profile listing', 'Up to 5 portfolio items', 'Unassigned lead pool access']) },
  { key: 'pro', name: 'Pro', price_inr: 999, billing_period: 'month', features: JSON.stringify(['Everything in Free', 'Priority directory ranking', 'Unlimited portfolio items', 'Direct leads (no pool sharing)']) },
  { key: 'premium', name: 'Premium', price_inr: 2499, billing_period: 'month', features: JSON.stringify(['Everything in Pro', 'Featured placement on homepage', 'Verified badge priority review', 'Monthly performance report']) },
];

const PRO_EXTRAS = [
  { email: 'priya.sharma@example.com', website: 'https://studionineinteriors.example.com', linkedin: 'https://linkedin.com/in/priya-sharma-design', state: 'Maharashtra', categories: ['Residential', 'Full-home Turnkey'], verification: 'manually_verified', aiScore: 88 },
  { email: 'arjun.mehta@example.com', website: 'https://mehtadesign.example.com', linkedin: 'https://linkedin.com/in/arjun-mehta', state: 'Delhi', categories: ['Commercial', 'Office Interiors'], verification: 'ai_review_completed', aiScore: 74 },
  { email: 'maya.kapoor@example.com', website: null, linkedin: 'https://linkedin.com/in/maya-kapoor', state: 'Karnataka', categories: ['Modular Kitchen'], verification: 'pending', aiScore: null },
  { email: 'rahul.nair@example.com', website: 'https://nairandsons.example.com', linkedin: null, state: 'Kerala', categories: ['Full-home Turnkey'], verification: 'needs_review', aiScore: 41 },
  { email: 'ananya.singh@example.com', website: 'https://ananyaliving.example.com', linkedin: 'https://linkedin.com/in/ananya-singh-interiors', state: 'Maharashtra', categories: ['Luxury Villas', 'Residential'], verification: 'manually_verified', aiScore: 91 },
  { email: 'kabir.joshi@example.com', website: null, linkedin: null, state: 'Rajasthan', categories: ['Residential'], verification: 'not_verified', aiScore: null },
  { email: 'isha.verma@example.com', website: 'https://vermainteriors.example.com', linkedin: 'https://linkedin.com/in/isha-verma', state: 'Telangana', categories: ['Office Interiors', 'Commercial'], verification: 'ai_review_completed', aiScore: 68 },
  { email: 'vikram.rao@example.com', website: 'https://raodesignhouse.example.com', linkedin: 'https://linkedin.com/in/vikram-rao-design', state: 'Tamil Nadu', categories: ['Commercial'], verification: 'manually_verified', aiScore: 85 },
  { email: 'neha.gupta@example.com', website: null, linkedin: 'https://linkedin.com/in/neha-gupta-design', state: 'Gujarat', categories: ['Residential'], verification: 'pending', aiScore: null },
  { email: 'aditya.bose@example.com', website: 'https://boseinteriors.example.com', linkedin: null, state: 'West Bengal', categories: ['Luxury Villas'], verification: 'needs_review', aiScore: 38 },
  { email: 'tara.menon@example.com', website: 'https://menonspaces.example.com', linkedin: 'https://linkedin.com/in/tara-menon', state: 'Punjab', categories: ['Full-home Turnkey', 'Residential'], verification: 'ai_review_completed', aiScore: 79 },
  { email: 'sahil.khanna@example.com', website: null, linkedin: null, state: 'Madhya Pradesh', categories: ['Modular Kitchen'], verification: 'not_verified', aiScore: null },
];

const PORTFOLIO_TEMPLATES = [
  { title: 'Sunlit Living Room Remodel', description: 'Full living-room renovation with custom joinery and a warm neutral palette.' },
  { title: 'Compact Modular Kitchen', description: 'Space-optimized modular kitchen for a 2BHK apartment.' },
  { title: 'Boutique Office Fit-out', description: '3,000 sq ft office interior with biophilic design elements.' },
];

const CREDENTIAL_TEMPLATES = [
  { type: 'certification', title: 'Certified Interior Designer', issuer: 'Indian Institute of Interior Designers', issued_year: 2019 },
  { type: 'membership', title: 'IIID Professional Member', issuer: 'IIID', issued_year: 2020 },
];
const IMAGE_ROOT = '/uploads/professionals';
const DEMO_IMAGES = [
  'showcase-living.jpg',
  'showcase-kitchen.webp',
  'showcase-bedroom.webp',
  'showcase-detail.webp',
  'showcase-office.webp',
  'showcase-wide.webp',
];

export default async function seed() {
  await sequelize.authenticate();
  const queryInterface = sequelize.getQueryInterface();
  const Sequelize = sequelize;
  const now = new Date();

  const [existingDemo] = await sequelize.query("SELECT id FROM professionals WHERE email = 'demo@partner.test' LIMIT 1");
  if (existingDemo.length) {
    const demoId = existingDemo[0].id;
    await sequelize.query(
      'UPDATE professionals SET profile_image_url = ? WHERE id = ? AND (profile_image_url IS NULL OR profile_image_url = "")',
      { replacements: [`${IMAGE_ROOT}/${DEMO_IMAGES[0]}`, demoId] }
    );
    const existingPortfolio = await sequelize.query(
      'SELECT id FROM professional_portfolio_items WHERE professional_id = ? ORDER BY sort_order ASC, created_at ASC',
      { replacements: [demoId], type: Sequelize.QueryTypes.SELECT }
    );
    for (let i = 0; i < existingPortfolio.length; i += 1) {
      await sequelize.query(
        'UPDATE professional_portfolio_items SET image_url = ? WHERE id = ?',
        { replacements: [`${IMAGE_ROOT}/${DEMO_IMAGES[i % DEMO_IMAGES.length]}`, existingPortfolio[i].id] }
      );
    }
    return;
  }

  {

    // 1. Listing plans
    await queryInterface.bulkInsert('professional_listing_plans', PLANS.map((p) => ({ ...p, is_active: true, created_at: now, updated_at: now })));

    // 2. Demo professional with simple, memorable creds
    const demoPasswordHash = await bcrypt.hash('DemoPartner123!', 10);
    await queryInterface.bulkInsert('professionals', [{
      name: 'Demo Partner',
      email: 'demo@partner.test',
      password_hash: demoPasswordHash,
      phone: '9800000000',
      company_name: 'Demo Partner Studio',
      specialization: 'Residential',
      categories: JSON.stringify(['Residential', 'Full-home Turnkey']),
      city: 'Mumbai',
      state: 'Maharashtra',
      service_areas: JSON.stringify(['Mumbai', 'Thane', 'Navi Mumbai']),
      portfolio_url: 'https://demopartnerstudio.example.com',
      profile_image_url: `${IMAGE_ROOT}/${DEMO_IMAGES[0]}`,
      website: 'https://demopartnerstudio.example.com',
      linkedin_url: 'https://linkedin.com/in/demo-partner',
      social_links: JSON.stringify({ instagram: 'https://instagram.com/demopartnerstudio' }),
      years_experience: 7,
      bio: 'Demo account for testing the Partner Segment end to end.',
      business_description: 'Demo Partner Studio is a seeded demo account — use it to click through registration, verification, directory listing, leads, and the mock paywall without affecting other seeded professionals.',
      status: 'approved',
      plan_tier: 'free',
      created_at: now,
      updated_at: now,
    }]);

    const allPros = await Sequelize.query('SELECT id, email FROM professionals', { type: Sequelize.QueryTypes.SELECT });
    const byEmail = Object.fromEntries(allPros.map((p) => [p.email, p.id]));

    // 3. Extend existing demo professionals with partner fields
    for (const extra of PRO_EXTRAS) {
      const id = byEmail[extra.email];
      if (!id) continue;
      await Sequelize.query(
        'UPDATE professionals SET website = ?, linkedin_url = ?, state = ?, categories = ?, service_areas = ? WHERE id = ?',
        { replacements: [extra.website, extra.linkedin, extra.state, JSON.stringify(extra.categories), JSON.stringify([extra.state]), id] }
      );
    }

    // 4. Verification rows (one per professional, varied statuses)
    const verificationRows = [];
    for (const extra of PRO_EXTRAS) {
      const id = byEmail[extra.email];
      if (!id) continue;
      const hasFlags = extra.verification === 'needs_review';
      verificationRows.push({
        professional_id: id,
        status: extra.verification,
        ai_score: extra.aiScore,
        ai_summary: extra.aiScore != null
          ? `AI-assisted indicator only — not a guarantee of identity, licensing, or business legitimacy. Submitted profile reads as ${extra.aiScore >= 70 ? 'detailed and consistent' : 'incomplete or inconsistent in places'}.`
          : (extra.verification === 'pending' ? 'AI-assisted indicator only — not a guarantee of identity, licensing, or business legitimacy. Awaiting first verification run.' : null),
        evidence: JSON.stringify([
          { field: 'businessDescription', submittedValue: null, note: 'Business description present and non-trivial', status: extra.verification === 'not_verified' ? 'flag' : 'ok' },
          { field: 'website', submittedValue: extra.website, note: 'Website URL well-formed', status: 'ok' },
          { field: 'portfolio', submittedValue: '2 item(s)', note: 'At least one portfolio item submitted', status: 'ok' },
        ]),
        flags: JSON.stringify(hasFlags ? ['Business description is vague ("good designs, great prices")', 'No credentials submitted'] : []),
        reviewed_by_admin_id: extra.verification === 'manually_verified' ? 1 : null,
        reviewed_at: extra.verification === 'manually_verified' ? now : null,
        created_at: now,
        updated_at: now,
      });
    }
    const demoId = byEmail['demo@partner.test'];
    verificationRows.push({
      professional_id: demoId, status: 'manually_verified', ai_score: 95,
      ai_summary: 'AI-assisted indicator only — not a guarantee of identity, licensing, or business legitimacy. Submitted profile reads as detailed and consistent.',
      evidence: JSON.stringify([{ field: 'businessDescription', submittedValue: null, note: 'Business description present and non-trivial', status: 'ok' }]),
      flags: JSON.stringify([]), reviewed_by_admin_id: 1, reviewed_at: now, created_at: now, updated_at: now,
    });
    await queryInterface.bulkInsert('professional_verifications', verificationRows);

    // 5. Portfolio + credentials (skip a couple of professionals on purpose for incomplete-profile states)
    const portfolioRows = [];
    const credentialRows = [];
    PRO_EXTRAS.forEach((extra, i) => {
      const id = byEmail[extra.email];
      if (!id || i % 5 === 4) return; // every 5th professional stays empty — incomplete-profile demo state
      PORTFOLIO_TEMPLATES.slice(0, 1 + (i % 3)).forEach((tpl, j) => portfolioRows.push({
        professional_id: id, title: tpl.title, description: tpl.description,
         image_url: `${IMAGE_ROOT}/${DEMO_IMAGES[(i + j) % DEMO_IMAGES.length]}`,
        project_url: null, sort_order: j, created_at: now, updated_at: now,
      }));
      if (i % 3 !== 2) CREDENTIAL_TEMPLATES.slice(0, 1 + (i % 2)).forEach((tpl) => credentialRows.push({
        professional_id: id, type: tpl.type, title: tpl.title, issuer: tpl.issuer, credential_url: null, issued_year: tpl.issued_year, created_at: now, updated_at: now,
      }));
    });
    [1, 2].forEach((j) => portfolioRows.push({
      professional_id: demoId, title: PORTFOLIO_TEMPLATES[j].title, description: PORTFOLIO_TEMPLATES[j].description,
      image_url: `${IMAGE_ROOT}/${DEMO_IMAGES[(j + 1) % DEMO_IMAGES.length]}`,
      project_url: null, sort_order: j, created_at: now, updated_at: now,
    }));
    credentialRows.push({ professional_id: demoId, type: 'certification', title: 'Certified Interior Designer', issuer: 'Indian Institute of Interior Designers', credential_url: null, issued_year: 2018, created_at: now, updated_at: now });

    if (portfolioRows.length) await queryInterface.bulkInsert('professional_portfolio_items', portfolioRows);
    if (credentialRows.length) await queryInterface.bulkInsert('professional_credentials', credentialRows);

    // 6. A few leads into in_discussion, so every lead status is represented
    await Sequelize.query("UPDATE leads SET status = 'in_discussion' WHERE status = 'contacted' AND id IN (SELECT id FROM (SELECT id FROM leads WHERE status = 'contacted' LIMIT 3) t)");

  console.log('\n  Demo professional login (partner dashboard):');
  console.log('    demo@partner.test / DemoPartner123!');
  console.log('  (all other seeded professionals share password: Professional123!)\n');
  }
}
