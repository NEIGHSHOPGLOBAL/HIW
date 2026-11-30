/**
 * Append-only seeder adding rate_card_items for the calculator tools that
 * aren't covered by 002-rate-card.js (wardrobe, ply, false ceiling, flooring,
 * electrical, design fee, margin, and the quick-estimate package rates).
 * Targets the same published global Bangalore rate card created by 002.
 */

import { sequelize } from '../../config/db.js';
import '../../app/models/index.js';
import { RateCard, RateCardItem } from '../../app/models/index.js';

const ITEMS = [
  // Tool 03 — Wardrobe
  { tool_key: 'wardrobe_hinged_rate', label: 'Hinged shutter rate per sq ft', unit: 'sqft', value: 1500 },
  { tool_key: 'wardrobe_sliding_rate', label: 'Sliding shutter rate per sq ft', unit: 'sqft', value: 1850 },
  { tool_key: 'wardrobe_loft_rate', label: 'Loft rate per sq ft', unit: 'sqft', value: 950 },
  { tool_key: 'wardrobe_loft_height', label: 'Default loft height', unit: 'ft', value: 2 },
  { tool_key: 'wardrobe_labour_pct', label: 'Installation labour % of material', unit: 'pct', value: 0.1 },
  { tool_key: 'wardrobe_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.22 },

  // Tool 04 — Ply & Laminate
  { tool_key: 'ply_sheet_size', label: 'Sheet size (8x4)', unit: 'sqft', value: 32 },
  { tool_key: 'ply_wastage_pct', label: 'Cutting wastage', unit: 'pct', value: 0.1 },
  { tool_key: 'ply_rate_per_sheet', label: 'Plywood rate per sheet', unit: 'sheet', value: 2800 },
  { tool_key: 'laminate_rate_per_sheet', label: 'Laminate rate per sheet', unit: 'sheet', value: 1500 },
  { tool_key: 'edge_band_rate', label: 'Edge band rate per running ft', unit: 'rft', value: 20 },
  { tool_key: 'ply_fixings_pct', label: 'Fixings % of material', unit: 'pct', value: 0.02 },

  // Tool 05 — False Ceiling
  { tool_key: 'ceiling_material_rate', label: 'Material rate per sq ft', unit: 'sqft', value: 60 },
  { tool_key: 'ceiling_labour_rate', label: 'Labour rate per sq ft', unit: 'sqft', value: 30 },
  { tool_key: 'ceiling_board_size', label: 'Gypsum board size', unit: 'sqft', value: 8 },
  { tool_key: 'ceiling_wastage_pct', label: 'Wastage', unit: 'pct', value: 0.05 },
  { tool_key: 'ceiling_area_per_downlight', label: 'Area covered per downlight', unit: 'sqft', value: 20 },
  { tool_key: 'ceiling_light_rate', label: 'Downlight rate each', unit: 'unit', value: 250 },
  { tool_key: 'ceiling_cove_rate', label: 'Cove labour rate per rft', unit: 'rft', value: 80 },
  { tool_key: 'ceiling_led_rate', label: 'LED profile rate per rft', unit: 'rft', value: 120 },
  { tool_key: 'ceiling_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.2 },

  // Tool 07 — Flooring & Tiles
  { tool_key: 'flooring_tile_size', label: 'Tile size', unit: 'sqft', value: 4 },
  { tool_key: 'flooring_pieces_per_box', label: 'Pieces per box', unit: 'pcs', value: 2 },
  { tool_key: 'flooring_box_price', label: 'Box price', unit: 'box', value: 900 },
  { tool_key: 'flooring_wastage_pct', label: 'Wastage', unit: 'pct', value: 0.1 },
  { tool_key: 'flooring_labour_rate', label: 'Labour rate per sq ft', unit: 'sqft', value: 25 },
  { tool_key: 'flooring_adhesive_rate', label: 'Adhesive rate per sq ft', unit: 'sqft', value: 15 },
  { tool_key: 'flooring_skirting_rate', label: 'Skirting rate per rft', unit: 'rft', value: 40 },
  { tool_key: 'flooring_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.2 },

  // Tool 08 — Electrical Points
  { tool_key: 'electrical_light_rate', label: 'Light point rate', unit: 'point', value: 600 },
  { tool_key: 'electrical_fan_rate', label: 'Fan point rate', unit: 'point', value: 800 },
  { tool_key: 'electrical_socket_6a_rate', label: '6A socket rate', unit: 'point', value: 350 },
  { tool_key: 'electrical_socket_16a_rate', label: '16A socket rate', unit: 'point', value: 500 },
  { tool_key: 'electrical_ac_point_rate', label: 'AC point rate', unit: 'point', value: 2500 },
  { tool_key: 'electrical_tv_point_rate', label: 'TV point rate', unit: 'point', value: 1200 },
  { tool_key: 'electrical_profile_light_rate', label: 'Profile light rate per rft', unit: 'rft', value: 300 },
  { tool_key: 'electrical_db_lump_sum', label: 'Distribution board lump sum', unit: 'lump', value: 15000 },
  { tool_key: 'electrical_labour_share_pct', label: 'Labour share of points value', unit: 'pct', value: 0.2 },
  { tool_key: 'electrical_margin_pct', label: 'Margin on price', unit: 'pct', value: 0.15 },

  // Tool 11 — Design Fee
  { tool_key: 'fee_percent_value', label: 'Design fee % of project value', unit: 'pct', value: 0.08 },
  { tool_key: 'fee_rate_per_sqft', label: 'Design fee rate per sq ft', unit: 'sqft', value: 40 },

  // Tool 12 — Material vs Labour Margin
  { tool_key: 'margin_overhead_pct', label: 'Overhead % of material+labour', unit: 'pct', value: 0.1 },
  { tool_key: 'margin_target_pct', label: 'Target margin %', unit: 'pct', value: 0.2 },

  // Quick Estimate / Tool 13 — per-sqft package rates
  { tool_key: 'package_budget_rate_per_sqft', label: 'Budget package rate per sq ft', unit: 'sqft', value: 1000 },
  { tool_key: 'package_mid_rate_per_sqft', label: 'Mid package rate per sq ft', unit: 'sqft', value: 1500 },
  { tool_key: 'package_premium_rate_per_sqft', label: 'Premium package rate per sq ft', unit: 'sqft', value: 2200 },
  { tool_key: 'package_luxury_rate_per_sqft', label: 'Luxury package rate per sq ft', unit: 'sqft', value: 3200 },
];

export default async function seed() {
  await sequelize.authenticate();
  const card = await RateCard.findOne({ where: { city: 'Bangalore', owner_type: 'global' } });
  if (!card) return; // 002-rate-card.js hasn't run yet — nothing to attach these to.

  const existingKeys = new Set(
    (await RateCardItem.findAll({ where: { rate_card_id: card.id } })).map((i) => i.tool_key)
  );
  const toInsert = ITEMS.filter((item) => !existingKeys.has(item.tool_key));
  if (!toInsert.length) return;

  await RateCardItem.bulkCreate(toInsert.map((item) => ({ ...item, rate_card_id: card.id })));
}
