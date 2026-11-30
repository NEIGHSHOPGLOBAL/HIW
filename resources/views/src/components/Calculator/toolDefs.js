/**
 * The 15 Smart Calculator tools — shared ordering/labels for the tool
 * sidebar in CalculatorToolView and defaults elsewhere.
 */

export const TOOLS = [
  { key: 'rooms', num: '01', label: 'Rooms & Areas' },
  { key: 'kitchen', num: '02', label: 'Kitchen' },
  { key: 'wardrobe', num: '03', label: 'Wardrobe' },
  { key: 'ply', num: '04', label: 'Plywood & Boards' },
  { key: 'ceiling', num: '05', label: 'False Ceiling' },
  { key: 'paint', num: '06', label: 'Paint & Wallpaper' },
  { key: 'flooring', num: '07', label: 'Flooring' },
  { key: 'electrical', num: '08', label: 'Electrical' },
  { key: 'boq', num: '09', label: 'BOQ' },
  { key: 'quotation', num: '10', label: 'Quotation' },
  { key: 'fee', num: '11', label: 'Design Fee' },
  { key: 'margin', num: '12', label: 'Margin' },
  { key: 'packages', num: '13', label: 'Packages' },
  { key: 'rates', num: '14', label: 'Rate Card' },
  { key: 'dashboard', num: '15', label: 'Dashboard' },
];

export const TOOL_BY_KEY = TOOLS.reduce((acc, t) => {
  acc[t.key] = t;
  return acc;
}, {});

// Tools edited through the generic PUT /tools/:tool endpoint (everything
// except rooms, boq, quotation and dashboard, which have dedicated flows).
export const GENERIC_TOOL_KEYS = ['kitchen', 'wardrobe', 'ply', 'ceiling', 'paint', 'flooring', 'electrical', 'fee', 'margin', 'packages', 'rates'];

export function labelFor(key) {
  return TOOL_BY_KEY[key]?.label || key;
}
