/**
 * Professional Service — application, login, profile, and directory logic
 * (Fix #5/#6, extended per partner.md for the Partner Segment).
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import professionalRepository from '../repositories/ProfessionalRepository.js';
import portfolioRepository from '../repositories/ProfessionalPortfolioRepository.js';
import credentialRepository from '../repositories/ProfessionalCredentialRepository.js';
import verificationRepository from '../repositories/ProfessionalVerificationRepository.js';
import rankingConfigRepository from '../repositories/DirectoryRankingConfigRepository.js';
import { jwtConfig } from '../../config/jwt.js';

class AuthError extends Error {
  constructor(message) {
    super(message);
    this.code = 'INVALID_CREDENTIALS';
  }
}

class EmailExistsError extends Error {
  constructor(message) {
    super(message);
    this.code = 'EMAIL_EXISTS';
  }
}

const PROFILE_FIELDS = [
  'name', 'phone', 'companyName', 'specialization', 'categories', 'city', 'state', 'serviceAreas',
  'portfolioUrl', 'website', 'linkedinUrl', 'socialLinks', 'yearsExperience', 'bio', 'businessDescription',
];

export class ProfessionalService {
  async apply(data) {
    const existing = await professionalRepository.findByEmail(data.email);
    if (existing) throw new EmailExistsError('An account with this email already exists');

    const passwordHash = await bcrypt.hash(data.password, 10);
    const professional = await professionalRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      phone: data.phone || null,
      companyName: data.companyName || null,
      specialization: data.specialization || null,
      categories: data.categories || (data.specialization ? [data.specialization] : []),
      city: data.city || null,
      state: data.state || null,
      serviceAreas: data.serviceAreas || (data.city ? [data.city] : []),
      portfolioUrl: data.portfolioUrl || null,
      website: data.website || null,
      linkedinUrl: data.linkedinUrl || null,
      socialLinks: data.socialLinks || {},
      yearsExperience: data.yearsExperience || null,
      bio: data.bio || null,
      businessDescription: data.businessDescription || null,
      status: 'approved', // Phase 1: auto-approve on signup (see FIXES.md #5) — listing approval; verification is separate, see partner.md §4
      planTier: 'free',
    });

    await verificationRepository.upsert(professional.id, { status: 'not_verified' });

    return this.toPublicDto(professional);
  }

  async login(email, password) {
    const professional = await professionalRepository.findByEmail(email);
    if (!professional) throw new AuthError('Invalid email or password');

    const valid = await bcrypt.compare(password, professional.passwordHash);
    if (!valid) throw new AuthError('Invalid email or password');

    const token = jwt.sign({ professionalId: professional.id }, jwtConfig.secret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    return { token, professional: this.toPublicDto(professional) };
  }

  async getById(id) {
    const professional = await professionalRepository.findById(id);
    return professional ? this.toPublicDto(professional) : null;
  }

  async updateProfile(id, data) {
    const payload = {};
    for (const field of PROFILE_FIELDS) {
      if (data[field] !== undefined) payload[field] = data[field];
    }
    const professional = await professionalRepository.update(id, payload);
    return professional ? this.toPublicDto(professional) : null;
  }

  async listDirectory(filters = {}) {
    const [professionals, config] = await Promise.all([
      professionalRepository.searchDirectory(filters),
      rankingConfigRepository.get(),
    ]);

    const ranked = await Promise.all(
      professionals.map(async (pro) => {
        const [portfolioCount, credentialCount] = await Promise.all([
          portfolioRepository.findForProfessional(pro.id).then((r) => r.length),
          credentialRepository.findForProfessional(pro.id).then((r) => r.length),
        ]);
        const completeness = this.completenessScore(pro, { portfolioCount, credentialCount });
        const verificationStatus = pro.verification?.status || 'not_verified';
        const score = this.relevanceScore({ pro, filters, completeness, verificationStatus, config });
        return { dto: this.toPublicDto(pro, { completeness, verificationStatus }), score };
      })
    );

    return ranked.sort((a, b) => b.score - a.score).map((r) => r.dto);
  }

  relevanceScore({ pro, filters, completeness, verificationStatus, config }) {
    let score = 0;
    if (filters.city && pro.city === filters.city) score += config.locationWeight;
    if (filters.category) {
      const matches = (pro.categories || []).some((c) => String(c).toLowerCase() === String(filters.category).toLowerCase())
        || String(pro.specialization || '').toLowerCase() === String(filters.category).toLowerCase();
      if (matches) score += config.categoryWeight;
    }
    score += (completeness / 100) * config.completenessWeight;
    const verificationPoints = { manually_verified: 1, ai_review_completed: 0.7, pending: 0.3, needs_review: 0.1, not_verified: 0 };
    score += (verificationPoints[verificationStatus] ?? 0) * config.verificationWeight;
    score += Math.min(1, (pro.yearsExperience || 0) / 15) * config.experienceWeight;
    return score;
  }

  completenessScore(pro, { portfolioCount, credentialCount }) {
    const checks = [
      Boolean(pro.name), Boolean(pro.companyName), Boolean(pro.bio || pro.businessDescription),
      Boolean(pro.city), Boolean((pro.categories || []).length || pro.specialization),
      Boolean(pro.portfolioUrl || pro.website), Boolean(pro.yearsExperience),
      portfolioCount > 0, credentialCount > 0, Boolean(pro.linkedinUrl),
    ];
    const passed = checks.filter(Boolean).length;
    return Math.round((passed / checks.length) * 100);
  }

  toPublicDto(professional, extra = {}) {
    return {
      id: professional.id,
      name: professional.name,
      email: professional.email,
      phone: professional.phone,
      companyName: professional.companyName,
      specialization: professional.specialization,
      categories: professional.categories || [],
      city: professional.city,
      state: professional.state,
      serviceAreas: professional.serviceAreas || [],
      portfolioUrl: professional.portfolioUrl,
      website: professional.website,
      linkedinUrl: professional.linkedinUrl,
      socialLinks: professional.socialLinks || {},
      profileImageUrl: professional.profileImageUrl || null,
      yearsExperience: professional.yearsExperience,
      bio: professional.bio,
      businessDescription: professional.businessDescription,
      planTier: professional.planTier,
      createdAt: professional.created_at,
      ...extra,
    };
  }
}

export { AuthError, EmailExistsError };
export default new ProfessionalService();
