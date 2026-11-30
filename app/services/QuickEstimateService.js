/**
 * Quick Estimate Service — the public "5-question" lightweight budget estimator
 * for visitors (blueprint: "Simplified 5-question budget estimator"). Stateless:
 * no DB project is created, this just turns 5 answers into a rough rupee range
 * using the city's rate card per-sqft package rates (Tool 13 style per-sqft
 * package pricing), falling back to sane defaults when no rate card exists yet
 * for that city.
 *
 * The 5 questions:
 *   1. carpetArea (sqft) OR bhkCount (1-4+, mapped to an assumed sqft)
 *   2. city
 *   3. budgetBand: 'budget' | 'mid' | 'premium' | 'luxury'
 *   4. finishLevel: 'standard' | 'premium'  (nudges the point estimate within the band)
 *   5. roomCount (informational — widens the range slightly for larger homes)
 */

import rateCardService from './RateCardService.js';
import { round2, ceilToStep } from './calculator/util.js';

// Assumed carpet area (sqft) per BHK count when the visitor doesn't know their
// exact area — rough Indian residential averages.
const BHK_SQFT_MAP = { 1: 600, 2: 900, 3: 1200, 4: 1600, 5: 2000 };

// Fallback per-sqft package rates (INR) when no published rate card exists for
// the requested city yet.
const DEFAULT_PACKAGE_RATES = { budget: 1000, mid: 1500, premium: 2200, luxury: 3200 };

const FINISH_MULTIPLIER = { standard: 1.0, premium: 1.15 };

const PACKAGE_TOOL_KEY_BY_BAND = {
  budget: 'package_budget_rate_per_sqft',
  mid: 'package_mid_rate_per_sqft',
  premium: 'package_premium_rate_per_sqft',
  luxury: 'package_luxury_rate_per_sqft',
};

export class QuickEstimateService {
  async estimate({ carpetArea, bhkCount, city, budgetBand = 'mid', finishLevel = 'standard', roomCount } = {}) {
    const area = Number(carpetArea) > 0 ? Number(carpetArea) : (BHK_SQFT_MAP[Number(bhkCount)] || BHK_SQFT_MAP[2]);
    const band = DEFAULT_PACKAGE_RATES[budgetBand] ? budgetBand : 'mid';
    const finishMultiplier = FINISH_MULTIPLIER[finishLevel] ?? 1.0;

    const ratePerSqft = await this.resolveRatePerSqft(city, band);

    // Widen the range a touch for homes with more declared rooms — more rooms
    // means more scope variance (extra wardrobes/false ceiling/electrical points).
    const roomSpread = Number(roomCount) > 4 ? 0.2 : 0.15;

    const pointEstimate = ceilToStep(area * ratePerSqft * finishMultiplier, 1000);
    const low = ceilToStep(pointEstimate * (1 - roomSpread), 1000);
    const high = ceilToStep(pointEstimate * (1 + roomSpread), 1000);

    return {
      carpetArea: area,
      city: city || null,
      budgetBand: band,
      finishLevel: finishLevel in FINISH_MULTIPLIER ? finishLevel : 'standard',
      roomCount: roomCount ? Number(roomCount) : null,
      ratePerSqft: round2(ratePerSqft),
      estimate: { low, point: pointEstimate, high },
      disclaimer: 'This is a rough indicative range based on typical rates. Use the full Smart Calculator for a detailed BOQ-based quote.',
    };
  }

  async resolveRatePerSqft(city, band) {
    if (city) {
      const card = await rateCardService.getDefaultForCity(city);
      if (card) {
        const toolKey = PACKAGE_TOOL_KEY_BY_BAND[band];
        const item = card.items.find((i) => i.toolKey === toolKey);
        if (item) return item.value;
      }
    }
    return DEFAULT_PACKAGE_RATES[band];
  }
}

export default new QuickEstimateService();
