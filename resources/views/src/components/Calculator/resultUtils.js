import { formatINR } from '../../theme/theme';

const MONEY_PATTERN = /price|cost|amount|total|fee|value/i;
const NON_MONEY_PATTERN = /length|area|perimeter|count|sqft|percent|pct|share|%/i;

/** camelCase / snake_case -> "Title Case" */
export function humanize(key) {
  if (!key) return '';
  const spaced = String(key)
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return spaced
    .split(' ')
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function isMoneyKey(key) {
  const k = String(key || '');
  return MONEY_PATTERN.test(k) && !NON_MONEY_PATTERN.test(k);
}

/** Format a single scalar value for display, keyed by its field name. */
export function formatScalar(key, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') {
    if (isMoneyKey(key)) return formatINR(value);
    // tabular-ish plain number with Indian grouping for readability
    const rounded = Math.round(value * 100) / 100;
    return rounded.toLocaleString('en-IN');
  }
  if (typeof value === 'string') return value;
  return String(value);
}

/**
 * Flatten a results object into renderable rows. Nested plain objects are
 * expanded into "Parent → Child" labeled rows one level deep; arrays are
 * summarized by length unless they're short arrays of primitives.
 */
export function toRows(results) {
  if (!results || typeof results !== 'object') return [];
  const rows = [];
  Object.entries(results).forEach(([key, value]) => {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const entries = Object.entries(value);
      if (entries.length === 0) {
        rows.push({ key, label: humanize(key), value: '—' });
      } else {
        entries.forEach(([subKey, subValue]) => {
          rows.push({
            key: `${key}.${subKey}`,
            label: `${humanize(key)} → ${humanize(subKey)}`,
            value: formatScalar(subKey, subValue),
          });
        });
      }
    } else if (Array.isArray(value)) {
      const allPrimitive = value.every((v) => v === null || typeof v !== 'object');
      rows.push({
        key,
        label: humanize(key),
        value: allPrimitive && value.length <= 6 ? value.join(', ') || '—' : `${value.length} item${value.length === 1 ? '' : 's'}`,
      });
    } else {
      rows.push({ key, label: humanize(key), value: formatScalar(key, value) });
    }
  });
  return rows;
}

/**
 * Pick up to `max` top-level numeric keys for the big "stat callout" row,
 * preferring keys that match the given substrings (in priority order),
 * then falling back to any other money-like numeric keys.
 */
export function pickStatKeys(results, preferredSubstrings = [], max = 3) {
  if (!results || typeof results !== 'object') return [];
  const keys = Object.keys(results).filter((k) => typeof results[k] === 'number' || typeof results[k] === 'string');
  const picked = [];

  preferredSubstrings.forEach((sub) => {
    if (picked.length >= max) return;
    const match = keys.find((k) => k.toLowerCase().includes(sub.toLowerCase()) && !picked.includes(k));
    if (match) picked.push(match);
  });

  if (picked.length < max) {
    const moneyKeys = keys.filter((k) => isMoneyKey(k) && !picked.includes(k) && typeof results[k] === 'number');
    moneyKeys.forEach((k) => {
      if (picked.length < max) picked.push(k);
    });
  }

  if (picked.length < max) {
    const numericKeys = keys.filter((k) => !picked.includes(k) && typeof results[k] === 'number');
    numericKeys.forEach((k) => {
      if (picked.length < max) picked.push(k);
    });
  }

  return picked.slice(0, max);
}

export const STAT_HINTS = {
  rooms: ['carpetArea', 'netWallArea', 'ceilingArea'],
  kitchen: ['price', 'margin', 'total'],
  wardrobe: ['price', 'total', 'margin'],
  ply: ['total', 'cost', 'amount'],
  ceiling: ['total', 'cost', 'amount'],
  paint: ['price', 'total', 'cost'],
  flooring: ['total', 'cost', 'amount'],
  electrical: ['total', 'cost', 'amount'],
  boq: ['grandTotal', 'boqTotal', 'perSqft'],
  quotation: ['total', 'status', 'validTill'],
  fee: ['fee', 'total', 'amount'],
  margin: ['margin', 'profit', 'total'],
  packages: ['total', 'price', 'amount'],
  rates: [],
  dashboard: ['quotationGrandTotal', 'totalBoq', 'carpetArea'],
};
