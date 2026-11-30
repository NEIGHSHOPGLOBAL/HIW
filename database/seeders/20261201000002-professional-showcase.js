/**
 * Showcase content for the professional directory.
 * Uses the reference images supplied in professionalui/ as local demo media.
 */
import { sequelize } from '../../config/db.js';
import {
  Professional,
  ProfessionalPortfolioItem,
  ProfessionalCredential,
  ProfessionalVerification,
} from '../../app/models/index.js';

const IMAGE_ROOT = '/uploads/professionals';
const IMAGES = [
  'showcase-living.jpg',
  'showcase-kitchen.webp',
  'showcase-bedroom.webp',
  'showcase-detail.webp',
  'showcase-office.webp',
  'showcase-wide.webp',
  'showcase-explore.webp',
  'showcase-firms.webp',
];

const SHOWCASE = [
  {
    email: 'priya.sharma@example.com',
    name: 'Priya Sharma',
    companyName: 'Studio Nine Interiors',
    city: 'Mumbai',
    specialization: 'Residential',
    categories: ['Residential Interiors', 'Full-home Turnkey'],
    serviceAreas: ['Mumbai', 'Thane', 'Navi Mumbai'],
    bio: 'Priya leads Studio Nine Interiors with a focus on light-filled, functional homes across Mumbai’s apartment and villa communities.',
    businessDescription:
      'Studio Nine Interiors is a Mumbai-based residential design practice specialising in full-home interiors for apartments, sea-facing homes and family villas. The studio is known for space planning that balances storage-heavy Indian households with an uncluttered, contemporary look — handling everything from concept layouts and 3D visualisation to modular furniture, false ceilings, electrical planning and final styling.',
  },
  {
    email: 'arjun.mehta@example.com',
    name: 'Arjun Mehta',
    companyName: 'Mehta Design Co.',
    city: 'Delhi',
    specialization: 'Commercial',
    categories: ['Commercial Interiors', 'Workplace Design'],
    serviceAreas: ['Delhi', 'Gurugram', 'Noida'],
    bio: 'Arjun heads Mehta Design Co., designing offices, retail stores and hospitality spaces across Delhi NCR that are built to perform as hard as they look.',
    businessDescription:
      'Mehta Design Co. is a commercial interior design firm serving corporate offices, retail chains, showrooms and F&B outlets across Delhi NCR. The team manages end-to-end commercial fit-outs — space planning for workflow and footfall, branding-led interiors, lighting design and MEP coordination — delivering spaces on tight commercial timelines without compromising on finish quality.',
  },
  {
    email: 'maya.kapoor@example.com',
    name: 'Maya Kapoor',
    companyName: 'Maya Spaces',
    city: 'Bengaluru',
    specialization: 'Modular Kitchen',
    categories: ['Modular Kitchens', 'Wardrobe & Storage Solutions'],
    serviceAreas: ['Bengaluru', 'Whitefield', 'Electronic City'],
    bio: 'Maya Kapoor runs Maya Spaces, a Bengaluru studio dedicated to modular kitchens and utility spaces engineered around how Indian families actually cook.',
    businessDescription:
      'Maya Spaces specialises in modular kitchens, utility areas and wardrobe systems for homes across Bengaluru. Every kitchen is designed around the client’s cooking habits and storage needs first, then detailed down to carcass material, hardware, countertop and appliance integration — with in-house measurement, 3D design approval and factory-fitted installation to keep execution precise and on schedule.',
  },
  {
    email: 'rahul.nair@example.com',
    name: 'Rahul Nair',
    companyName: 'Nair & Sons Interiors',
    city: 'Kochi',
    specialization: 'Full-home Turnkey',
    categories: ['Full-Home Turnkey', 'Civil & Carpentry Execution'],
    serviceAreas: ['Kochi', 'Ernakulam', 'Thrissur'],
    bio: 'Rahul Nair continues three generations of craftsmanship at Nair & Sons Interiors, delivering full-home turnkey projects across Kochi and the backwaters region.',
    businessDescription:
      'Nair & Sons Interiors is a full-home turnkey contractor based in Kochi, built on three generations of carpentry and civil work experience. The firm takes projects from architectural drawings through civil modifications, electrical and plumbing, carpentry, false ceiling, painting and final décor — offering homeowners a single point of accountability instead of coordinating multiple vendors.',
  },
  {
    email: 'ananya.singh@example.com',
    name: 'Ananya Singh',
    companyName: 'Ananya Living',
    city: 'Pune',
    specialization: 'Luxury Villas',
    categories: ['Luxury Villas', 'Bespoke Residential Design'],
    serviceAreas: ['Pune', 'Pimpri-Chinchwad', 'Lonavala'],
    bio: 'Ananya Singh founded Ananya Living to design luxury villas and bungalows around Pune that feel personal, not showroom-perfect.',
    businessDescription:
      'Ananya Living designs and executes luxury villa and independent-bungalow interiors in and around Pune, working closely with architects on large-format homes. The studio’s work centres on bespoke furniture, curated material palettes — natural stone, veneer, brass detailing — and lighting direction, with a dedicated site team overseeing execution from interior planning through to final handover styling.',
  },
  {
    email: 'kabir.joshi@example.com',
    name: 'Kabir Joshi',
    companyName: 'Kabir Studio',
    city: 'Jaipur',
    specialization: 'Office Interiors',
    categories: ['Office Interiors', 'Workspace Design'],
    serviceAreas: ['Jaipur', 'Ajmer Road corridor'],
    bio: 'Kabir Joshi leads Kabir Studio, designing offices and co-working spaces in Jaipur that are built for focus, collaboration and growth.',
    businessDescription:
      'Kabir Studio designs and fits out offices, co-working spaces and startup workspaces across Jaipur. The studio works on space efficiency per desk, acoustic and lighting comfort, meeting-room and breakout zoning, and brand-forward reception design — managing civil, electrical and furniture procurement through to handover for teams ranging from ten-seat offices to full corporate floors.',
  },
  {
    email: 'isha.verma@example.com',
    name: 'Isha Verma',
    companyName: 'Verma Interiors',
    city: 'Hyderabad',
    specialization: 'Residential',
    categories: ['Residential Interiors', 'Home Interior Design'],
    serviceAreas: ['Hyderabad', 'Secunderabad', 'Gachibowli'],
    bio: 'Isha Verma runs Verma Interiors, designing warm, livable homes for families across Hyderabad’s growing residential neighbourhoods.',
    businessDescription:
      'Verma Interiors is a residential interior design studio serving apartments, villas and gated communities across Hyderabad. The practice is built around detailed client consultations before design — understanding family routines, storage needs and budget — followed by complete execution covering civil work, modular furniture, false ceilings, electricals and soft furnishings, delivered with transparent, milestone-based payments.',
  },
  {
    email: 'vikram.rao@example.com',
    name: 'Vikram Rao',
    companyName: 'Rao Design House',
    city: 'Chennai',
    specialization: 'Commercial',
    categories: ['Commercial Interiors', 'Retail & Workplace Fit-outs'],
    serviceAreas: ['Chennai', 'OMR corridor'],
    bio: 'Vikram Rao heads Rao Design House, a Chennai-based firm delivering commercial interiors for offices, clinics and retail spaces.',
    businessDescription:
      'Rao Design House delivers commercial interior fit-outs for offices, clinics, showrooms and retail outlets across Chennai. The firm’s strength is fast, compliant execution — fire-safety and statutory clearances, structured cabling, signage integration and durable finishes chosen for high-footfall use — backed by a dedicated project manager on every site to keep commercial handover dates on track.',
  },
  {
    email: 'neha.gupta@example.com',
    name: 'Neha Gupta',
    companyName: 'Neha Gupta Design',
    city: 'Ahmedabad',
    specialization: 'Modular Kitchen',
    categories: ['Modular Kitchens', 'Compact Storage Solutions'],
    serviceAreas: ['Ahmedabad', 'Gandhinagar'],
    bio: 'Neha Gupta designs modular kitchens and wardrobes across Ahmedabad, pairing clean Scandinavian lines with practical Indian storage.',
    businessDescription:
      'Neha Gupta Design specialises in modular kitchens, wardrobes and compact storage solutions for homes across Ahmedabad. Each project begins with a detailed kitchen-layout and usage study, followed by material selection across laminate, acrylic and PU finishes and appliance integration, with factory-made modules installed on-site by an in-house carpentry team — keeping quality consistent and installation timelines short.',
  },
  {
    email: 'aditya.bose@example.com',
    name: 'Aditya Bose',
    companyName: 'Bose & Co. Interiors',
    city: 'Kolkata',
    specialization: 'Full-home Turnkey',
    categories: ['Full-Home Turnkey', 'Design & Build'],
    serviceAreas: ['Kolkata', 'Salt Lake', 'New Town'],
    bio: 'Aditya Bose leads Bose & Co. Interiors, taking full-home projects across Kolkata from architectural drawing to move-in day.',
    businessDescription:
      'Bose & Co. Interiors is a full-home turnkey design and execution firm based in Kolkata, handling apartments and independent houses from design development through civil work, electrical and plumbing, carpentry, painting and décor. The firm’s model centres on a single fixed-price contract and a dedicated site supervisor, removing the need for clients to manage multiple contractors themselves.',
  },
  {
    email: 'tara.menon@example.com',
    name: 'Tara Menon',
    companyName: 'Menon Spaces',
    city: 'Chandigarh',
    specialization: 'Luxury Villas',
    categories: ['Luxury Villas', 'Bespoke Residential Design'],
    serviceAreas: ['Chandigarh', 'Mohali', 'Panchkula'],
    bio: 'Tara Menon runs Menon Spaces, designing luxury villas and farmhouses around Chandigarh with a calm, material-first sensibility.',
    businessDescription:
      'Menon Spaces designs luxury villas, farmhouses and large independent homes in and around Chandigarh. The studio works alongside architects from the planning stage, developing bespoke furniture, stone and timber material palettes, and landscape-linked interior layouts — with execution overseen in-house through civil finishing, custom joinery, lighting design and final styling.',
  },
  {
    email: 'sahil.khanna@example.com',
    name: 'Sahil Khanna',
    companyName: 'Khanna Design Studio',
    city: 'Indore',
    specialization: 'Office Interiors',
    categories: ['Office Interiors', 'Institutional Interiors'],
    serviceAreas: ['Indore', 'Ujjain belt'],
    bio: 'Sahil Khanna heads Khanna Design Studio, designing offices and institutional interiors across Indore built for everyday efficiency.',
    businessDescription:
      'Khanna Design Studio designs and executes office and institutional interiors — corporate floors, banks, educational and healthcare facilities — across Indore. The studio focuses on durable, low-maintenance material specification, accessible and code-compliant layouts, and structured electrical and data cabling, delivering projects through a phased execution plan that keeps client operations running with minimal disruption.',
  },
];

export default async function seed() {
  await sequelize.authenticate();

  for (let i = 0; i < SHOWCASE.length; i += 1) {
    const entry = SHOWCASE[i];
    const professional = await Professional.findOne({ where: { email: entry.email } });
    if (!professional) continue;

    await professional.update({
      companyName: entry.companyName,
      city: entry.city,
      specialization: entry.specialization,
      categories: entry.categories,
      serviceAreas: entry.serviceAreas,
      yearsExperience: Math.max(professional.yearsExperience || 0, 5 + (i % 9)),
      bio: entry.bio,
      businessDescription: entry.businessDescription,
      profileImageUrl: `${IMAGE_ROOT}/${IMAGES[i % IMAGES.length]}`,
      linkedinUrl: `https://www.linkedin.com/company/${entry.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    });

    const existingPortfolio = await ProfessionalPortfolioItem.count({ where: { professionalId: professional.id } });
    if (!existingPortfolio) {
      for (let item = 0; item < 3; item += 1) {
        await ProfessionalPortfolioItem.create({
          professionalId: professional.id,
          title: ['Quiet luxury residence', 'Material-led living room', 'Contemporary workspace'][item],
          description: ['A calm, layered home built around natural light.', 'A tactile palette of stone, timber and soft neutrals.', 'A focused workplace designed for flow and collaboration.'][item],
          imageUrl: `${IMAGE_ROOT}/${IMAGES[(i + item) % IMAGES.length]}`,
          sortOrder: item,
        });
      }
    } else {
      // Repair older demo rows that used remote placeholder images. Keep the
      // portfolio content but point every item at a real local showcase image.
      const portfolioItems = await ProfessionalPortfolioItem.findAll({
        where: { professionalId: professional.id },
        order: [['sortOrder', 'ASC'], ['created_at', 'ASC']],
      });
      for (let item = 0; item < portfolioItems.length; item += 1) {
        await portfolioItems[item].update({
          imageUrl: `${IMAGE_ROOT}/${IMAGES[(i + item) % IMAGES.length]}`,
        });
      }
    }

    const existingCredential = await ProfessionalCredential.count({ where: { professionalId: professional.id } });
    if (!existingCredential) {
      await ProfessionalCredential.create({
        professionalId: professional.id,
        type: 'certification',
        title: 'Professional Interior Design Practice',
        issuer: 'Home Interiors World Showcase',
        issuedYear: 2024,
      });
    }

    await ProfessionalVerification.findOrCreate({
      where: { professionalId: professional.id },
      defaults: {
        status: i < 8 ? 'manually_verified' : 'ai_review_completed',
        aiScore: 90 - (i % 8),
        aiSummary: 'Showcase profile reviewed for completeness and professional presentation.',
        evidence: ['profile', 'portfolio', 'credentials'],
        flags: [],
      },
    });
  }
}
