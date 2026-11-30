/**
 * Tool 10 — Client Quotation.
 *
 * Inputs: firmBranding (JSON passthrough), quoteNo, quoteDate, validityDays,
 * boqAmount (BOQ/tool totals being quoted, pre-contingency), contingencyPct,
 * discountPct, gstPct, extraItemsTotal, stageShares (default [0.1,0.4,0.4,0.1],
 * must sum to 1.0).
 *
 * Formulas:
 *   contingencyAmount = boqAmount x contingencyPct
 *   grossAmount       = boqAmount + contingencyAmount + extraItemsTotal
 *   discountAmount     = grossAmount x discountPct
 *   taxableValue       = grossAmount - discountAmount
 *   gstAmount          = taxableValue x gstPct
 *   preRoundTotal      = taxableValue + gstAmount
 *   grandTotal         = ROUND(preRoundTotal)   <- nearest whole rupee
 *   roundOff           = grandTotal - preRoundTotal   (small +/- adjustment, shown on the quote)
 *   stageAmounts[i]    = grandTotal x stageShare[i]
 *   validTill          = quoteDate + validityDays
 *
 * Golden check (boqAmount=423000 [=kitchen price 298000 + paint price 125000],
 * contingency=0.03, discount=0.05, GST=0.18, extraItems=165000,
 * stageShares=[0.1,0.4,0.4,0.1]):
 *   contingencyAmount=12690, grossAmount=600690, discountAmount=30034.5,
 *   taxableValue=570655.5, gstAmount=102717.99, preRoundTotal=673373.49,
 *   roundOff=-0.49, grandTotal=673373,
 *   stage1=67337.3, stage2=269349.2, stage3=269349.2, stage4=67337.3.
 */

import { round2, roundRupee } from './util.js';

const DEFAULT_STAGE_SHARES = [0.1, 0.4, 0.4, 0.1];

export function calculate(inputs = {}) {
  const boqAmount = Number(inputs.boqAmount) || 0;
  const contingencyPct = Number(inputs.contingencyPct) || 0;
  const discountPct = Number(inputs.discountPct) || 0;
  const gstPct = Number(inputs.gstPct) || 0;
  const extraItemsTotal = Number(inputs.extraItemsTotal) || 0;
  const stageShares = Array.isArray(inputs.stageShares) && inputs.stageShares.length
    ? inputs.stageShares.map(Number)
    : DEFAULT_STAGE_SHARES;

  const contingencyAmount = boqAmount * contingencyPct;
  const grossAmount = boqAmount + contingencyAmount + extraItemsTotal;
  const discountAmount = grossAmount * discountPct;
  const taxableValue = grossAmount - discountAmount;
  const gstAmount = taxableValue * gstPct;
  const preRoundTotal = taxableValue + gstAmount;
  const grandTotal = roundRupee(preRoundTotal);
  const roundOff = round2(grandTotal - preRoundTotal);

  const stageAmounts = stageShares.map((share) => round2(grandTotal * share));

  let validTill = null;
  if (inputs.quoteDate && inputs.validityDays !== undefined) {
    const date = new Date(inputs.quoteDate);
    if (!Number.isNaN(date.getTime())) {
      date.setDate(date.getDate() + Number(inputs.validityDays || 0));
      validTill = date.toISOString().slice(0, 10);
    }
  }

  return {
    quoteNo: inputs.quoteNo || null,
    firmBranding: inputs.firmBranding || null,
    boqAmount: round2(boqAmount),
    contingencyAmount: round2(contingencyAmount),
    grossAmount: round2(grossAmount),
    discountAmount: round2(discountAmount),
    taxableValue: round2(taxableValue),
    gstAmount: round2(gstAmount),
    roundOff,
    grandTotal,
    stageShares,
    stageAmounts,
    validTill,
  };
}

export default { calculate };
