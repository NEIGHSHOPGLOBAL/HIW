/**
 * Tool 14 — Rate Revision.
 *
 * Inputs: increasePct, roundStep; items: [{ toolKey, label, currentRate, lastChangedDate,
 *   monthlyVolume, marketMin, marketMax }]
 *
 * Formulas (per item):
 *   newRate            = ROUNDUP(currentRate x (1 + increasePct) / roundStep) x roundStep
 *   extraValuePerMonth = monthlyVolume x (newRate - currentRate)
 *   flag               = "Below market" when newRate < marketMin
 */

import { round2, ceilToStep } from './util.js';

export function calculate(inputs = {}) {
  const increasePct = Number(inputs.increasePct) || 0;
  const roundStep = Number(inputs.roundStep) || 1;
  const items = Array.isArray(inputs.items) ? inputs.items : [];

  let totalExtraValuePerMonth = 0;
  const flagged = [];

  const results = items.map((item) => {
    const currentRate = Number(item.currentRate) || 0;
    const monthlyVolume = Number(item.monthlyVolume) || 0;
    const marketMin = item.marketMin !== undefined && item.marketMin !== null ? Number(item.marketMin) : null;
    const marketMax = item.marketMax !== undefined && item.marketMax !== null ? Number(item.marketMax) : null;

    const newRate = ceilToStep(currentRate * (1 + increasePct), roundStep);
    const extraValuePerMonth = monthlyVolume * (newRate - currentRate);
    const belowMarket = marketMin !== null && newRate < marketMin;

    totalExtraValuePerMonth += extraValuePerMonth;
    if (belowMarket) flagged.push(item.toolKey || item.label);

    return {
      toolKey: item.toolKey || null,
      label: item.label || '',
      currentRate: round2(currentRate),
      newRate,
      extraValuePerMonth: round2(extraValuePerMonth),
      marketMin,
      marketMax,
      belowMarket,
      lastChangedDate: item.lastChangedDate || null,
    };
  });

  return {
    items: results,
    totalExtraValuePerMonth: round2(totalExtraValuePerMonth),
    flagged,
  };
}

export default { calculate };
