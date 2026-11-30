/**
 * Shared math helpers for the Smart Calculator pure engine.
 *
 * Global rounding rule (per blueprint): money values are rounded UP to a
 * step (1000 / 500 / 5000 / etc.) after first snapping to 6 decimal places
 * with round6() — this avoids floating point artefacts (e.g. 0.1 + 0.2)
 * showing up as a spurious extra unit after Math.ceil().
 */

/** Snap a float to 6 decimal places to kill binary floating point dust. */
export function round6(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6;
}

/** Round a currency value to 2 decimal places (paise), killing float dust. */
export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/** Round to the nearest whole rupee. */
export function roundRupee(value) {
  return Math.round(Number(value));
}

/** ROUNDUP(value) — ceiling of a 6-decimal-snapped number (e.g. litres, sheets, boards). */
export function ceilInt(value) {
  return Math.ceil(round6(value));
}

/** ROUNDUP(value / step) * step — e.g. price rounded up to the nearest 1000/500/5000. */
export function ceilToStep(value, step = 1) {
  if (!step) return round2(value);
  return Math.ceil(round6(value / step)) * step;
}

/** Clamp a value to a minimum of 0 (areas/quantities never go negative). */
export function nonNegative(value) {
  return Math.max(0, Number(value) || 0);
}

/** Pick numeric rate_card_item values keyed by tool_key, falling back to defaults. */
export function pickRates(rateCardItems = [], keys = {}) {
  const byKey = {};
  for (const item of rateCardItems) {
    byKey[item.tool_key] = Number(item.value);
  }
  const out = {};
  for (const [outKey, toolKey] of Object.entries(keys)) {
    out[outKey] = byKey[toolKey] !== undefined ? byKey[toolKey] : undefined;
  }
  return out;
}

export default { round6, round2, roundRupee, ceilInt, ceilToStep, nonNegative, pickRates };
