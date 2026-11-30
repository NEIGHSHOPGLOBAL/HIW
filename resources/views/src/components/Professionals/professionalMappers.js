/**
 * Map backend professional/lead DTOs into the ProfessionalSegment UI shape
 * (and the reverse for writes).
 */

import { professionalMediaUrl } from '../../theme/professionalTheme';

const SHOWCASE = [
  'showcase-living.jpg',
  'showcase-kitchen.webp',
  'showcase-bedroom.webp',
  'showcase-detail.webp',
  'showcase-office.webp',
  'showcase-wide.webp',
];

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000';
const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=500';

const VERIFICATION_TO_UI = {
  manually_verified: 'Approved',
  ai_review_completed: 'Approved',
  pending: 'In review',
  needs_review: 'Resubmission requested',
  not_verified: 'Not submitted',
  Submitted: 'Submitted',
};

const LEAD_STATUS_TO_UI = {
  new: 'New',
  contacted: 'Contacted',
  in_discussion: 'In discussion',
  shortlisted: 'Shortlisted',
  won: 'Won',
  closed: 'Closed',
  archived: 'Archived',
};

const LEAD_STATUS_TO_API = {
  New: 'new',
  Contacted: 'contacted',
  'In discussion': 'in_discussion',
  Shortlisted: 'shortlisted',
  Won: 'won',
  Closed: 'closed',
  Archived: 'archived',
};

function showcaseUrl(id, indexOffset = 0) {
  const file = SHOWCASE[Math.abs((Number(id) || 0) + indexOffset) % SHOWCASE.length];
  return professionalMediaUrl(`/uploads/professionals/${file}`) || FALLBACK_COVER;
}

function formatRelativeDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const diffMs = Date.now() - date.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function mapVerificationStatusToUi(status) {
  return VERIFICATION_TO_UI[status] || status || 'Not submitted';
}

export function mapLeadStatusToUi(status) {
  return LEAD_STATUS_TO_UI[status] || status || 'New';
}

export function mapLeadStatusToApi(status) {
  if (!status) return 'new';
  if (LEAD_STATUS_TO_API[status]) return LEAD_STATUS_TO_API[status];
  // already snake_case from API
  return String(status).toLowerCase().replace(/\s+/g, '_');
}

export function mapDirectoryProfessional(pro) {
  const cover = professionalMediaUrl(pro.profileImageUrl) || showcaseUrl(pro.id, 0);
  const avatar = professionalMediaUrl(pro.profileImageUrl) || showcaseUrl(pro.id, 2) || FALLBACK_AVATAR;
  const portfolioImages = (pro.portfolio || [])
    .map((item) => professionalMediaUrl(item.imageUrl || item.coverImageUrl))
    .filter(Boolean);
  if (!portfolioImages.length && cover) portfolioImages.push(cover);

  return {
    id: pro.id,
    name: pro.name,
    companyName: pro.companyName || pro.name,
    specialization: pro.specialization || (pro.categories || [])[0] || 'Interior designer',
    categories: pro.categories || [],
    city: pro.city || '',
    state: pro.state || '',
    yearsExperience: pro.yearsExperience || 0,
    description: pro.businessDescription || pro.bio || '',
    businessDescription: pro.businessDescription || '',
    bio: pro.bio || '',
    serviceAreas: pro.serviceAreas || (pro.city ? [pro.city] : []),
    projects: (pro.portfolio || []).length || 0,
    verificationStatus: mapVerificationStatusToUi(pro.verificationStatus || pro.verification?.status),
    cover: cover || FALLBACK_COVER,
    avatar: avatar || FALLBACK_AVATAR,
    portfolioImages,
    email: pro.email,
    phone: pro.phone,
    website: pro.website,
    linkedinUrl: pro.linkedinUrl,
    planTier: pro.planTier || 'free',
    completeness: pro.completeness,
  };
}

export function mapDashboardProfessional(pro, { portfolio = [], verification } = {}) {
  const base = mapDirectoryProfessional({ ...pro, portfolio, verificationStatus: verification?.status || pro.verificationStatus });
  return {
    ...base,
    ...pro,
    companyName: pro.companyName || base.companyName,
    secondarySpecializations: (pro.categories || []).filter((c) => c !== pro.specialization),
    serviceAreas: pro.serviceAreas || base.serviceAreas,
    projectTypes: Array.isArray(pro.categories) && pro.categories.length ? pro.categories : ['Residential'],
    verificationStatus: mapVerificationStatusToUi(verification?.status || pro.verificationStatus),
    planTier: pro.planTier || 'free',
    status: 'Published',
    portfolio: (portfolio || []).map(mapPortfolioItemToUi),
    email: pro.email,
    phone: pro.phone || '',
    website: pro.website || '',
    linkedinUrl: pro.linkedinUrl || '',
    yearsExperience: pro.yearsExperience ?? '',
    bio: pro.bio || '',
    businessDescription: pro.businessDescription || '',
  };
}

export function mapPortfolioItemToUi(item) {
  return {
    id: item.id,
    title: item.title,
    description: item.description || '',
    coverImageUrl: professionalMediaUrl(item.imageUrl) || item.coverImageUrl || '',
    projectType: item.projectType || 'Residential',
    roomType: item.roomType || '',
    location: item.location || '',
    completionYear: item.completionYear || item.issuedYear || '',
    budgetRange: item.budgetRange || '',
    services: item.services || [],
    projectUrl: item.projectUrl || '',
  };
}

export function mapPortfolioItemToApi(item) {
  return {
    title: item.title,
    description: [
      item.description,
      item.projectType ? `Type: ${item.projectType}` : null,
      item.location ? `Location: ${item.location}` : null,
      item.completionYear ? `Year: ${item.completionYear}` : null,
      item.budgetRange ? `Budget: ${item.budgetRange}` : null,
      Array.isArray(item.services) && item.services.length ? `Services: ${item.services.join(', ')}` : null,
    ].filter(Boolean).join('\n'),
    imageUrl: item.coverImageUrl || item.imageUrl || null,
    projectUrl: item.projectUrl || null,
  };
}

export function mapLeadToUi(lead) {
  const message = lead.message || '';
  return {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone || '',
    city: lead.city || extractTagged(message, 'City') || '',
    projectType: lead.projectType || extractTagged(message, 'Project type') || 'Residential',
    roomType: lead.roomType || extractTagged(message, 'Room') || '',
    budget: lead.budget || extractTagged(message, 'Budget') || '',
    timeline: lead.timeline || extractTagged(message, 'Timeline') || '',
    message: stripTaggedMeta(message),
    status: mapLeadStatusToUi(lead.status),
    createdAt: formatRelativeDate(lead.createdAt),
  };
}

export function mapProfileUpdateToApi(profile) {
  return {
    name: profile.name,
    phone: profile.phone || null,
    companyName: profile.companyName || null,
    specialization: profile.specialization || null,
    categories: [
      profile.specialization,
      ...(profile.secondarySpecializations || []),
      ...(profile.projectTypes || []),
    ].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i),
    city: profile.city || null,
    state: profile.state || null,
    serviceAreas: profile.serviceAreas || [],
    website: profile.website || null,
    linkedinUrl: profile.linkedinUrl || null,
    yearsExperience: profile.yearsExperience === '' || profile.yearsExperience == null
      ? null
      : Number(profile.yearsExperience),
    bio: profile.bio || null,
    businessDescription: profile.businessDescription || null,
  };
}

export function mapApplyPayloadToApi(payload) {
  return {
    name: payload.name,
    email: payload.email,
    password: payload.password,
    phone: payload.phone || undefined,
    companyName: payload.companyName || undefined,
    specialization: payload.specialization,
    categories: [payload.specialization, ...(payload.focus || [])].filter(Boolean),
    city: payload.city,
    state: payload.state || undefined,
    website: payload.website || undefined,
    linkedinUrl: payload.linkedinUrl || undefined,
    yearsExperience: payload.yearsExperience ? Number(payload.yearsExperience) : undefined,
    bio: payload.bio || undefined,
    businessDescription: payload.businessDescription || undefined,
    serviceAreas: payload.serviceAreas?.length
      ? payload.serviceAreas
      : (payload.city ? [payload.city] : undefined),
  };
}

export function composeEnquiryMessage(enquiry) {
  const lines = [
    enquiry.message?.trim(),
    enquiry.city ? `City: ${enquiry.city}` : null,
    enquiry.projectType ? `Project type: ${enquiry.projectType}` : null,
    enquiry.roomType ? `Room: ${enquiry.roomType}` : null,
    enquiry.budget ? `Budget: ${enquiry.budget}` : null,
    enquiry.timeline ? `Timeline: ${enquiry.timeline}` : null,
  ].filter(Boolean);
  return lines.join('\n');
}

function extractTagged(message, label) {
  if (!message) return '';
  const re = new RegExp(`${label}:\\s*(.+)`, 'i');
  const match = String(message).split('\n').map((line) => line.match(re)).find(Boolean);
  return match ? match[1].trim() : '';
}

function stripTaggedMeta(message) {
  if (!message) return '';
  return String(message)
    .split('\n')
    .filter((line) => !/^(City|Project type|Room|Budget|Timeline):/i.test(line.trim()))
    .join('\n')
    .trim();
}

export default {
  mapDirectoryProfessional,
  mapDashboardProfessional,
  mapPortfolioItemToUi,
  mapPortfolioItemToApi,
  mapLeadToUi,
  mapLeadStatusToApi,
  mapProfileUpdateToApi,
  mapApplyPayloadToApi,
  composeEnquiryMessage,
  mapVerificationStatusToUi,
};
