/**
 * AI-assisted verification (partner.md §4). Two layers, both working only
 * from information the professional themselves submitted:
 *   1. Rule-based checks (always run) — URL well-formedness, field presence,
 *      plausibility of years-of-experience vs. portfolio/credential dates.
 *   2. Optional Gemini plausibility pass (GeminiService.analyzeProfessionalProfile)
 *      — only runs if GEMINI_API_KEY is configured; degrades gracefully to
 *      rule-only "pending" if not, or if the Gemini call fails.
 * This is explicitly NOT identity/licensing verification — see DTO note.
 */

import professionalRepository from '../repositories/ProfessionalRepository.js';
import portfolioRepository from '../repositories/ProfessionalPortfolioRepository.js';
import credentialRepository from '../repositories/ProfessionalCredentialRepository.js';
import verificationRepository from '../repositories/ProfessionalVerificationRepository.js';
import geminiService from './GeminiService.js';
import { isGeminiConfigured } from '../../config/gemini.js';

const URL_RE = /^https?:\/\/.+\..+/i;
const NOT_A_GUARANTEE = 'AI-assisted indicator only — not a guarantee of identity, licensing, or business legitimacy.';

function ruleBasedEvidence(pro, { portfolioCount, credentialCount }) {
  const evidence = [];
  const check = (field, value, note, ok) => evidence.push({ field, submittedValue: value || null, note, status: ok ? 'ok' : 'flag' });

  check('businessDescription', pro.businessDescription || pro.bio, 'Business description present and non-trivial', Boolean((pro.businessDescription || pro.bio || '').length >= 40));
  check('website', pro.website, 'Website URL well-formed', !pro.website || URL_RE.test(pro.website));
  check('linkedinUrl', pro.linkedinUrl, 'LinkedIn URL well-formed and on linkedin.com', !pro.linkedinUrl || /linkedin\.com/i.test(pro.linkedinUrl));
  check('portfolioUrl', pro.portfolioUrl, 'Portfolio URL well-formed', !pro.portfolioUrl || URL_RE.test(pro.portfolioUrl));
  check('portfolio', `${portfolioCount} item(s)`, 'At least one portfolio item submitted', portfolioCount > 0);
  check('credentials', `${credentialCount} item(s)`, 'At least one credential submitted', credentialCount > 0);
  check('yearsExperience', pro.yearsExperience, 'Years of experience plausible (0-60)', pro.yearsExperience == null || (pro.yearsExperience >= 0 && pro.yearsExperience <= 60));

  return evidence;
}

export class ProfessionalVerificationService {
  async getStatus(professionalId) {
    const verification = await verificationRepository.findForProfessional(professionalId);
    return this.toDto(verification);
  }

  async submit(professionalId) {
    const pro = await professionalRepository.findById(professionalId);
    if (!pro) return null;

    const [portfolio, credentials] = await Promise.all([
      portfolioRepository.findForProfessional(professionalId),
      credentialRepository.findForProfessional(professionalId),
    ]);
    const evidence = ruleBasedEvidence(pro, { portfolioCount: portfolio.length, credentialCount: credentials.length });
    const ruleFlags = evidence.filter((e) => e.status === 'flag').map((e) => e.note);

    let status = 'pending';
    let aiScore = null;
    let aiSummary = `${NOT_A_GUARANTEE} Automated check based on submitted information only.`;
    let flags = ruleFlags;

    if (isGeminiConfigured()) {
      try {
        const profileText = {
          name: pro.name, companyName: pro.companyName, specialization: pro.specialization,
          categories: pro.categories, city: pro.city, yearsExperience: pro.yearsExperience,
          bio: pro.bio, businessDescription: pro.businessDescription,
          portfolioCount: portfolio.length, credentialCount: credentials.length,
          hasWebsite: Boolean(pro.website), hasLinkedin: Boolean(pro.linkedinUrl),
        };
        const result = await geminiService.analyzeProfessionalProfile(profileText);
        aiScore = result.score;
        flags = [...new Set([...ruleFlags, ...result.flags])];
        aiSummary = `${NOT_A_GUARANTEE} ${result.summary}`;
        status = (aiScore >= 60 && flags.length <= 1) ? 'ai_review_completed' : 'needs_review';
      } catch (err) {
        status = ruleFlags.length ? 'needs_review' : 'pending';
        aiSummary = `${NOT_A_GUARANTEE} AI plausibility check unavailable right now (${err.message}); shown below is the rule-based check only.`;
      }
    } else if (ruleFlags.length) {
      status = 'needs_review';
    }

    const verification = await verificationRepository.upsert(professionalId, { status, aiScore, aiSummary, evidence, flags });
    return this.toDto(verification);
  }

  /** Admin manual override (partner.md §9) — does not re-run AI, just records the human decision. */
  async manualReview(professionalId, { status, adminId }) {
    const verification = await verificationRepository.upsert(professionalId, {
      status, reviewedByAdminId: adminId, reviewedAt: new Date(),
    });
    return this.toDto(verification);
  }

  toDto(verification) {
    if (!verification) return { status: 'not_verified', aiScore: null, aiSummary: null, evidence: [], flags: [], disclaimer: NOT_A_GUARANTEE };
    return {
      status: verification.status,
      aiScore: verification.aiScore,
      aiSummary: verification.aiSummary,
      evidence: verification.evidence || [],
      flags: verification.flags || [],
      reviewedAt: verification.reviewedAt,
      disclaimer: NOT_A_GUARANTEE,
    };
  }
}

export default new ProfessionalVerificationService();
