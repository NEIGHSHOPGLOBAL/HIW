/**
 * Tool 12 — Material vs Labour Margin.
 *
 * Inputs: overheadPct, targetMarginPct, supervisorMonthlySalary, projectDurationMonths;
 * heads: [{ name, materialCost, labourCost, quotedPrice }]
 *
 * Formulas (per head):
 *   overheadAmount   = (materialCost + labourCost) x overheadPct
 *   supervisionCost  = salary x months, ALLOCATED ACROSS HEADS BY EACH HEAD'S SHARE
 *                       of total (materialCost + labourCost) — i.e. a head that is
 *                       60% of the job's base cost absorbs 60% of the supervisor's
 *                       salary for the duration. Documented design choice (the
 *                       blueprint leaves the allocation method to the implementer).
 *   totalCost        = materialCost + labourCost + overheadAmount + allocatedSupervision
 *   realMargin       = quotedPrice - totalCost
 *   realMarginPct    = realMargin / quotedPrice
 *   flag             = "Below target" when realMarginPct < targetMarginPct
 *   labourShare      = labourCost / (materialCost + labourCost)
 */

import { round2 } from './util.js';

export function calculate(inputs = {}) {
  const overheadPct = Number(inputs.overheadPct) || 0;
  const targetMarginPct = Number(inputs.targetMarginPct) || 0;
  const supervisorMonthlySalary = Number(inputs.supervisorMonthlySalary) || 0;
  const projectDurationMonths = Number(inputs.projectDurationMonths) || 0;
  const heads = Array.isArray(inputs.heads) ? inputs.heads : [];

  const totalSupervisionCost = supervisorMonthlySalary * projectDurationMonths;
  const totalBaseCost = heads.reduce((sum, h) => sum + (Number(h.materialCost) || 0) + (Number(h.labourCost) || 0), 0);

  const headResults = heads.map((head) => {
    const materialCost = Number(head.materialCost) || 0;
    const labourCost = Number(head.labourCost) || 0;
    const quotedPrice = Number(head.quotedPrice) || 0;
    const baseCost = materialCost + labourCost;

    const overheadAmount = baseCost * overheadPct;
    const supervisionShare = totalBaseCost > 0 ? baseCost / totalBaseCost : 0;
    const allocatedSupervision = totalSupervisionCost * supervisionShare;

    const totalCost = baseCost + overheadAmount + allocatedSupervision;
    const realMargin = quotedPrice - totalCost;
    const realMarginPct = quotedPrice > 0 ? realMargin / quotedPrice : 0;
    const labourShare = baseCost > 0 ? labourCost / baseCost : 0;
    const belowTarget = realMarginPct < targetMarginPct;

    return {
      name: head.name || 'Head',
      materialCost: round2(materialCost),
      labourCost: round2(labourCost),
      quotedPrice: round2(quotedPrice),
      overheadAmount: round2(overheadAmount),
      allocatedSupervision: round2(allocatedSupervision),
      totalCost: round2(totalCost),
      realMargin: round2(realMargin),
      realMarginPct: round2(realMarginPct),
      labourShare: round2(labourShare),
      belowTarget,
    };
  });

  const overallQuoted = headResults.reduce((sum, h) => sum + h.quotedPrice, 0);
  const overallCost = headResults.reduce((sum, h) => sum + h.totalCost, 0);
  const overallMargin = overallQuoted - overallCost;

  return {
    heads: headResults,
    flagged: headResults.filter((h) => h.belowTarget).map((h) => h.name),
    overall: {
      quotedPrice: round2(overallQuoted),
      totalCost: round2(overallCost),
      realMargin: round2(overallMargin),
      realMarginPct: overallQuoted > 0 ? round2(overallMargin / overallQuoted) : 0,
    },
  };
}

export default { calculate };
