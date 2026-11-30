/**
 * Tool 03 — Wardrobe.
 *
 * Inputs:
 *   hingedRate, slidingRate (rate per sqft, picked per wardrobe's shutterType)
 *   loftRate (per sqft), loftHeight (ft)
 *   labourPct, marginPct
 *   wardrobes: [{ width, height, shutterType: 'hinged'|'sliding', loft: bool, internalsCost }]
 *
 * Per wardrobe:
 *   shutterArea = width x height
 *   loftArea    = loft ? width x loftHeight : 0
 *   shutterRate = shutterType === 'sliding' ? slidingRate : hingedRate
 *   material    = shutterArea x shutterRate + loftArea x loftRate + internalsCost
 *   cost        = material x (1 + labourPct)
 *   price       = cost / (1 - marginPct)
 *
 * Outputs: per wardrobe + totals (sqft, cost, price, avg per sqft).
 */

import { round2 } from './util.js';

export function calculate(inputs = {}) {
  const hingedRate = Number(inputs.hingedRate) || 0;
  const slidingRate = Number(inputs.slidingRate) || 0;
  const loftRate = Number(inputs.loftRate) || 0;
  const loftHeight = Number(inputs.loftHeight) || 0;
  const labourPct = Number(inputs.labourPct) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const wardrobes = Array.isArray(inputs.wardrobes) ? inputs.wardrobes : [];

  const items = wardrobes.map((w) => {
    const width = Number(w.width) || 0;
    const height = Number(w.height) || 0;
    const hasLoft = Boolean(w.loft);
    const internalsCost = Number(w.internalsCost) || 0;
    const shutterType = String(w.shutterType || 'hinged').toLowerCase();
    const shutterRate = shutterType === 'sliding' ? slidingRate : hingedRate;

    const shutterArea = width * height;
    const loftArea = hasLoft ? width * loftHeight : 0;
    const material = shutterArea * shutterRate + loftArea * loftRate + internalsCost;
    const cost = material * (1 + labourPct);
    const price = cost / (1 - marginPct);

    return {
      width,
      height,
      shutterType,
      loft: hasLoft,
      shutterArea: round2(shutterArea),
      loftArea: round2(loftArea),
      totalArea: round2(shutterArea + loftArea),
      material: round2(material),
      cost: round2(cost),
      price: round2(price),
    };
  });

  const totals = items.reduce(
    (acc, item) => {
      acc.totalSqft += item.totalArea;
      acc.cost += item.cost;
      acc.price += item.price;
      return acc;
    },
    { totalSqft: 0, cost: 0, price: 0 }
  );

  return {
    wardrobes: items,
    totals: {
      totalSqft: round2(totals.totalSqft),
      cost: round2(totals.cost),
      price: round2(totals.price),
      avgPerSqft: totals.totalSqft > 0 ? round2(totals.price / totals.totalSqft) : 0,
    },
  };
}

export default { calculate };
