/**
 * Tool 11 — Design Fee.
 *
 * Inputs: basis ('percent'|'per_sqft'|'fixed'), percentValue, ratePerSqft, fixedFee,
 * includedVisits, extraVisits, ratePerVisit, gstPct, projectValue, carpetArea.
 *
 * Formulas:
 *   fee            = basis==='percent'   ? projectValue x percentValue
 *                   : basis==='per_sqft' ? carpetArea x ratePerSqft
 *                   : fixedFee
 *   extraVisitFee  = extraVisits x ratePerVisit
 *   feeBeforeGST   = fee + extraVisitFee
 *   feeWithGST     = feeBeforeGST x (1 + gstPct)
 *   effectivePct   = feeBeforeGST / projectValue
 *   perSqft        = feeBeforeGST / carpetArea
 *   perVisit       = feeBeforeGST / (includedVisits + extraVisits)
 */

import { round2 } from './util.js';

export function calculate(inputs = {}) {
  const basis = inputs.basis || 'percent';
  const percentValue = Number(inputs.percentValue) || 0;
  const ratePerSqft = Number(inputs.ratePerSqft) || 0;
  const fixedFee = Number(inputs.fixedFee) || 0;
  const includedVisits = Number(inputs.includedVisits) || 0;
  const extraVisits = Number(inputs.extraVisits) || 0;
  const ratePerVisit = Number(inputs.ratePerVisit) || 0;
  const gstPct = Number(inputs.gstPct) || 0;
  const projectValue = Number(inputs.projectValue) || 0;
  const carpetArea = Number(inputs.carpetArea) || 0;

  let fee = 0;
  if (basis === 'percent') fee = projectValue * percentValue;
  else if (basis === 'per_sqft') fee = carpetArea * ratePerSqft;
  else fee = fixedFee;

  const extraVisitFee = extraVisits * ratePerVisit;
  const feeBeforeGST = fee + extraVisitFee;
  const feeWithGST = feeBeforeGST * (1 + gstPct);
  const totalVisits = includedVisits + extraVisits;

  return {
    basis,
    fee: round2(fee),
    extraVisitFee: round2(extraVisitFee),
    feeBeforeGST: round2(feeBeforeGST),
    feeWithGST: round2(feeWithGST),
    effectivePct: projectValue > 0 ? round2(feeBeforeGST / projectValue) : 0,
    perSqft: carpetArea > 0 ? round2(feeBeforeGST / carpetArea) : 0,
    perVisit: totalVisits > 0 ? round2(feeBeforeGST / totalVisits) : 0,
  };
}

export default { calculate };
