/**
 * Shopping-list category vocabulary used to constrain Gemini's structured output.
 * Matches the categories actually present across both catalog tables (`products`
 * — the curated internal catalog — and `furniture_products` — the affiliate
 * catalog) so every Gemini-suggested item has a real chance of matching a
 * real product. See app/services/ProductMatchService.js for the matching logic.
 */

export const PRODUCT_CATEGORIES = [
  'sofa', 'coffee_table', 'accent_chair', 'floor_lamp', 'area_rug', 'wall_art',
  'indoor_plant', 'tv_unit', 'dining_table', 'dining_chair', 'bed_frame',
  'wardrobe', 'bookshelf', 'pendant_light', 'kitchen_island', 'bar_stool',
  'curtain', 'mirror', 'outdoor_seating', 'storage_ottoman',
];

export default PRODUCT_CATEGORIES;
