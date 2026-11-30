/**
 * Per-tool input field definitions for CalculatorToolView's generic form
 * renderer. Field names are our best-guess match to the backend contract
 * documented for each tool; the backend is being built in parallel, so
 * `GenericForm` also renders any extra keys it finds already saved on a
 * project's toolData entry that aren't in this list (see GenericForm.js).
 *
 * type: 'number' | 'text' | 'select'
 */

export const KITCHEN_FIELDS = [
  { key: 'layout', label: 'Layout', type: 'select', options: ['U-shape', 'L-shape', 'Island', 'Straight'], default: 'L-shape' },
  { key: 'baseUnitsRft', label: 'Base units', unit: 'rft', type: 'number' },
  { key: 'wallUnitsRft', label: 'Wall units', unit: 'rft', type: 'number' },
  { key: 'tallUnitsCount', label: 'Tall units', unit: 'count', type: 'number' },
  { key: 'baseRatePerRft', label: 'Base rate', unit: '₹/rft', type: 'number' },
  { key: 'wallRatePerRft', label: 'Wall rate', unit: '₹/rft', type: 'number' },
  { key: 'tallRateEach', label: 'Tall unit rate', unit: '₹ each', type: 'number' },
  { key: 'cornerExtraEach', label: 'Corner extra', unit: '₹ each', type: 'number' },
  { key: 'countertopDepthFt', label: 'Countertop depth', unit: 'ft', type: 'number' },
  { key: 'countertopRatePerSqft', label: 'Countertop rate', unit: '₹/sqft', type: 'number' },
  { key: 'hardwareTotal', label: 'Hardware total', unit: '₹', type: 'number' },
  { key: 'labourPct', label: 'Labour', unit: '%', type: 'number' },
  { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
];

export const PAINT_FIELDS = [
  { key: 'wallAreaSqft', label: 'Wall area', unit: 'sqft', type: 'number' },
  { key: 'ceilingAreaSqft', label: 'Ceiling area', unit: 'sqft', type: 'number' },
  { key: 'featureWallSqft', label: 'Feature wall area', unit: 'sqft', type: 'number' },
  { key: 'coats', label: 'Coats', unit: 'count', type: 'number', default: 2 },
  { key: 'coveragePerLitrePerCoat', label: 'Coverage', unit: 'sqft/L/coat', type: 'number' },
  { key: 'canSizeLitres', label: 'Can size', unit: 'L', type: 'number' },
  { key: 'paintRatePerLitre', label: 'Paint rate', unit: '₹/L', type: 'number' },
  { key: 'primerCoveragePerLitre', label: 'Primer coverage', unit: 'sqft/L', type: 'number' },
  { key: 'primerRatePerLitre', label: 'Primer rate', unit: '₹/L', type: 'number' },
  { key: 'puttyCoveragePerKg', label: 'Putty coverage', unit: 'sqft/kg', type: 'number' },
  { key: 'puttyRatePerKg', label: 'Putty rate', unit: '₹/kg', type: 'number' },
  { key: 'wallpaperRollCoversSqft', label: 'Wallpaper roll covers', unit: 'sqft/roll', type: 'number' },
  { key: 'wallpaperRatePerRoll', label: 'Wallpaper rate', unit: '₹/roll', type: 'number' },
  { key: 'wallpaperWastagePct', label: 'Wallpaper wastage', unit: '%', type: 'number' },
  { key: 'paintingLabourPerSqft', label: 'Painting labour', unit: '₹/sqft', type: 'number' },
  { key: 'wallpaperFixingPerRoll', label: 'Wallpaper fixing', unit: '₹/roll', type: 'number' },
  { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
];

export const GENERIC_FIELDS = {
  wardrobe: [
    { key: 'widthFt', label: 'Width', unit: 'ft', type: 'number' },
    { key: 'heightFt', label: 'Height', unit: 'ft', type: 'number' },
    { key: 'shutterType', label: 'Shutter type', type: 'select', options: ['Laminate', 'Veneer', 'Acrylic', 'Membrane'], default: 'Laminate' },
    { key: 'loft', label: 'Loft', type: 'select', options: ['Yes', 'No'], default: 'No' },
    { key: 'internals', label: 'Internals', type: 'select', options: ['Basic', 'Modular', 'Premium'], default: 'Basic' },
    { key: 'ratePerSqft', label: 'Rate', unit: '₹/sqft', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  ply: [
    { key: 'boardType', label: 'Board type', type: 'select', options: ['MR', 'BWR', 'BWP', 'Marine'], default: 'BWR' },
    { key: 'thicknessMm', label: 'Thickness', unit: 'mm', type: 'number' },
    { key: 'sqftRequired', label: 'Area required', unit: 'sqft', type: 'number' },
    { key: 'ratePerSqft', label: 'Rate', unit: '₹/sqft', type: 'number' },
    { key: 'wastagePct', label: 'Wastage', unit: '%', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  ceiling: [
    { key: 'ceilingType', label: 'Ceiling type', type: 'select', options: ['Gypsum', 'POP', 'Grid'], default: 'Gypsum' },
    { key: 'areaSqft', label: 'Area', unit: 'sqft', type: 'number' },
    { key: 'ratePerSqft', label: 'Rate', unit: '₹/sqft', type: 'number' },
    { key: 'coveLightingRft', label: 'Cove lighting', unit: 'rft', type: 'number' },
    { key: 'coveLightingRate', label: 'Cove lighting rate', unit: '₹/rft', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  flooring: [
    { key: 'areaSqft', label: 'Area', unit: 'sqft', type: 'number' },
    { key: 'tileSize', label: 'Tile size', type: 'text', placeholder: 'e.g. 600x600mm' },
    { key: 'piecesPerBox', label: 'Pieces per box', unit: 'count', type: 'number' },
    { key: 'wastagePct', label: 'Wastage', unit: '%', type: 'number' },
    { key: 'ratePerSqft', label: 'Material rate', unit: '₹/sqft', type: 'number' },
    { key: 'labourRate', label: 'Labour rate', unit: '₹/sqft', type: 'number' },
    { key: 'adhesiveRate', label: 'Adhesive rate', unit: '₹/sqft', type: 'number' },
    { key: 'skirtingRate', label: 'Skirting rate', unit: '₹/rft', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  electrical: [
    { key: 'pointsCount', label: 'Points', unit: 'count', type: 'number' },
    { key: 'ratePerPoint', label: 'Rate per point', unit: '₹', type: 'number' },
    { key: 'wiringType', label: 'Wiring type', type: 'select', options: ['Copper', 'FRLS Copper'], default: 'FRLS Copper' },
    { key: 'mcbDbCost', label: 'MCB / DB cost', unit: '₹', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  fee: [
    { key: 'feeType', label: 'Fee type', type: 'select', options: ['Fixed', 'Per Sqft', 'Percentage'], default: 'Per Sqft' },
    { key: 'feeValue', label: 'Fee value', unit: '₹ or %', type: 'number' },
    { key: 'carpetAreaSqft', label: 'Carpet area', unit: 'sqft', type: 'number' },
    { key: 'marginPct', label: 'Margin', unit: '%', type: 'number' },
  ],
  margin: [
    { key: 'materialCost', label: 'Material cost', unit: '₹', type: 'number' },
    { key: 'labourCost', label: 'Labour cost', unit: '₹', type: 'number' },
    { key: 'overheadPct', label: 'Overhead', unit: '%', type: 'number' },
    { key: 'desiredMarginPct', label: 'Desired margin', unit: '%', type: 'number' },
  ],
  packages: [
    { key: 'packageTier', label: 'Package tier', type: 'select', options: ['Essential', 'Premium', 'Luxury'], default: 'Premium' },
    { key: 'carpetAreaSqft', label: 'Carpet area', unit: 'sqft', type: 'number' },
    { key: 'ratePerSqft', label: 'Rate', unit: '₹/sqft', type: 'number' },
    { key: 'inclusions', label: 'Inclusions', type: 'text', placeholder: 'e.g. Kitchen, Wardrobes, Ceiling' },
  ],
  rates: [
    { key: 'city', label: 'City', type: 'text', placeholder: 'e.g. Bangalore' },
    { key: 'markupPct', label: 'Markup over default card', unit: '%', type: 'number' },
    { key: 'notes', label: 'Notes', type: 'text' },
  ],
};
