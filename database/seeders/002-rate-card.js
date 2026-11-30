/**
 * Seeds one published global rate card for Bangalore using the Calculator Demo
 * sheet's sample values (blueprint sheet 9b) so the calculator has real defaults.
 */

import { sequelize } from '../../config/db.js';
import '../../app/models/index.js';
import { RateCard, RateCardItem } from '../../app/models/index.js';

const ITEMS = [
  { tool_key: 'kitchen_base_rate', label: 'Base unit rate per rft', unit: 'rft', value: 4200 },
  { tool_key: 'kitchen_wall_rate', label: 'Wall unit rate per rft', unit: 'rft', value: 3200 },
  { tool_key: 'kitchen_tall_rate', label: 'Tall unit rate each', unit: 'unit', value: 28000 },
  { tool_key: 'kitchen_corner_extra', label: 'Corner unit extra each', unit: 'unit', value: 6500 },
  { tool_key: 'kitchen_counter_rate', label: 'Countertop rate per sq ft', unit: 'sqft', value: 450 },
  { tool_key: 'kitchen_labour_pct', label: 'Installation labour % of material', unit: 'pct', value: 0.08 },
  { tool_key: 'kitchen_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.25 },
  { tool_key: 'paint_rate_per_litre', label: 'Paint rate per litre', unit: 'litre', value: 380 },
  { tool_key: 'paint_coverage_per_litre', label: 'Coverage per litre per coat', unit: 'sqft', value: 110 },
  { tool_key: 'paint_can_size', label: 'Paint can size', unit: 'litre', value: 10 },
  { tool_key: 'primer_coverage', label: 'Primer coverage per litre', unit: 'sqft', value: 120 },
  { tool_key: 'primer_rate', label: 'Primer rate per litre', unit: 'litre', value: 220 },
  { tool_key: 'putty_coverage', label: 'Putty coverage per kg', unit: 'sqft', value: 12 },
  { tool_key: 'putty_rate', label: 'Putty rate per kg', unit: 'kg', value: 26 },
  { tool_key: 'wallpaper_roll_covers', label: 'Wallpaper roll covers', unit: 'sqft', value: 57 },
  { tool_key: 'wallpaper_rate', label: 'Wallpaper rate per roll', unit: 'roll', value: 2200 },
  { tool_key: 'wallpaper_wastage_pct', label: 'Wallpaper wastage', unit: 'pct', value: 0.15 },
  { tool_key: 'paint_labour_per_sqft', label: 'Painting labour per sq ft', unit: 'sqft', value: 14 },
  { tool_key: 'wallpaper_fixing_per_roll', label: 'Wallpaper fixing per roll', unit: 'roll', value: 350 },
  { tool_key: 'paint_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.2 },
  { tool_key: 'contingency_pct', label: 'Contingency', unit: 'pct', value: 0.03 },
  { tool_key: 'gst_pct', label: 'GST', unit: 'pct', value: 0.18 },
  { tool_key: 'quote_discount_pct', label: 'Discount', unit: 'pct', value: 0.05 },
];

export default async function seed() {
  await sequelize.authenticate();
  const existing = await RateCard.findOne({ where: { city: 'Bangalore', owner_type: 'global' } });
  if (existing) return;

  const card = await RateCard.create({
    owner_type: 'global',
    city: 'Bangalore',
    name: 'Bangalore Default Rates',
    version: 1,
    status: 'published',
    effective_from: new Date().toISOString().slice(0, 10),
  });

  await RateCardItem.bulkCreate(ITEMS.map((item) => ({ ...item, rate_card_id: card.id })));
}
