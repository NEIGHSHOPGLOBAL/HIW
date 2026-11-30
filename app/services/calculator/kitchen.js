/**
 * Tool 02 — Modular Kitchen.
 *
 * Inputs:
 *   layout: 'U-shape' | 'L-shape' | 'Island' | 'Straight'
 *   baseRft, wallRft, tallUnits (nos)
 *   baseRate, wallRate, tallRate, cornerExtra
 *   counterDepth (ft), counterRate (per sqft)
 *   hardwareTotal
 *   labourPct (of material), marginPct (on price)
 *
 * Formulas:
 *   cornerUnits = U-shape -> 2, (L-shape | Island) -> 1, else -> 0
 *   cabinets    = base x baseRate + wall x wallRate + tall x tallRate + corners x cornerExtra
 *   countertop  = baseRft x counterDepth x counterRate
 *   material    = cabinets + countertop + hardwareTotal
 *   labour      = material x labourPct
 *   cost        = material + labour
 *   price       = ROUNDUP(cost / (1 - marginPct) / 1000) x 1000
 *   margin      = price - cost
 *
 * Golden check (see scripts/test-calculator.mjs): layout=L-shape, base=14, wall=10,
 * tall=1, baseRate=4200, wallRate=3200, tallRate=28000, cornerExtra=6500,
 * counterDepth=2, counterRate=450, hardware=68700, labourPct=0.08, marginPct=0.25
 * -> cornerUnits=1, cabinets=125300, countertop=12600, material=206600,
 *    labour=16528, cost=223128, price=298000, margin=74872.
 */

import { round2, ceilToStep } from './util.js';

const PRICE_ROUND_STEP = 1000;

function cornerUnitsFor(layout) {
  const normalized = String(layout || '').toLowerCase();
  if (normalized === 'u-shape' || normalized === 'u shape' || normalized === 'u') return 2;
  if (normalized === 'l-shape' || normalized === 'l shape' || normalized === 'l' || normalized === 'island') return 1;
  return 0;
}

export function calculate(inputs = {}) {
  const layout = inputs.layout || 'Straight';
  const baseRft = Number(inputs.baseRft) || 0;
  const wallRft = Number(inputs.wallRft) || 0;
  const tallUnits = Number(inputs.tallUnits) || 0;
  const baseRate = Number(inputs.baseRate) || 0;
  const wallRate = Number(inputs.wallRate) || 0;
  const tallRate = Number(inputs.tallRate) || 0;
  const cornerExtra = Number(inputs.cornerExtra) || 0;
  const counterDepth = Number(inputs.counterDepth) || 0;
  const counterRate = Number(inputs.counterRate) || 0;
  const hardwareTotal = Number(inputs.hardwareTotal) || 0;
  const labourPct = Number(inputs.labourPct) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const cornerUnits = cornerUnitsFor(layout);

  const cabinets = baseRft * baseRate + wallRft * wallRate + tallUnits * tallRate + cornerUnits * cornerExtra;
  const countertop = baseRft * counterDepth * counterRate;
  const material = cabinets + countertop + hardwareTotal;
  const labour = material * labourPct;
  const cost = material + labour;
  const price = ceilToStep(cost / (1 - marginPct), PRICE_ROUND_STEP);
  const margin = price - cost;

  return {
    layout,
    cornerUnits,
    cabinets: round2(cabinets),
    countertop: round2(countertop),
    material: round2(material),
    labour: round2(labour),
    cost: round2(cost),
    price,
    margin: round2(margin),
  };
}

export default { calculate };
