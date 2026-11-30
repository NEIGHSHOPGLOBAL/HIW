/**
 * Tool 13 — Package Compare.
 *
 * Inputs: carpetArea, gstPct, actualBOQTotal (optional, for comparison);
 * packages: [{ name ('Basic'|'Premium'|'Luxury'), componentRates: { kitchen, wardrobe,
 *   flooring, paint, ... } (per sqft), roundStep }]
 *
 * Formulas (per package):
 *   ratePerSqft      = Sum(componentRates)
 *   packagePrice     = ROUNDUP(carpetArea x ratePerSqft / roundStep) x roundStep
 *   withGST          = packagePrice x (1 + gstPct)
 *   differenceVsBOQ  = packagePrice - actualBOQTotal
 */

import { round2, ceilToStep } from './util.js';

export function calculate(inputs = {}) {
  const carpetArea = Number(inputs.carpetArea) || 0;
  const gstPct = Number(inputs.gstPct) || 0;
  const actualBOQTotal = inputs.actualBOQTotal !== undefined ? Number(inputs.actualBOQTotal) : null;
  const packages = Array.isArray(inputs.packages) ? inputs.packages : [];

  const results = packages.map((pkg) => {
    const componentRates = pkg.componentRates || {};
    const ratePerSqft = Object.values(componentRates).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const roundStep = Number(pkg.roundStep) || 1000;

    const packagePrice = ceilToStep(carpetArea * ratePerSqft, roundStep);
    const withGST = round2(packagePrice * (1 + gstPct));
    const differenceVsBOQ = actualBOQTotal !== null ? round2(packagePrice - actualBOQTotal) : null;

    return {
      name: pkg.name || 'Package',
      ratePerSqft: round2(ratePerSqft),
      packagePrice,
      withGST,
      differenceVsBOQ,
    };
  });

  return { carpetArea, packages: results };
}

export default { calculate };
