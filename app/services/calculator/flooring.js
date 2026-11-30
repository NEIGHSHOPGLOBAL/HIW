/**
 * Tool 07 — Flooring & Tiles.
 *
 * Inputs: area (sqft, from Tool 01), perimeter (for skirting, from Tool 01),
 * tileSize (sqft), piecesPerBox, boxPrice, wastagePct, labourRate (per sqft),
 * adhesiveRate (per sqft), skirtingRate (per running length), marginPct.
 *
 * Formulas:
 *   tiles    = ROUNDUP(area x (1 + wastagePct) / tileSize)
 *   boxes    = ROUNDUP(tiles / piecesPerBox)
 *   skirting = perimeter  (from Tool 01)
 *   material = boxes x boxPrice + area x adhesiveRate + skirting x skirtingRate
 *   labour   = area x labourRate
 *   cost     = material + labour
 *   price    = cost / (1 - marginPct)
 */

import { round2, ceilInt } from './util.js';

export function calculate(inputs = {}) {
  const area = Number(inputs.area) || 0;
  const perimeter = Number(inputs.perimeter) || 0;
  const tileSize = Number(inputs.tileSize) || 1;
  const piecesPerBox = Number(inputs.piecesPerBox) || 1;
  const boxPrice = Number(inputs.boxPrice) || 0;
  const wastagePct = Number(inputs.wastagePct) || 0;
  const labourRate = Number(inputs.labourRate) || 0;
  const adhesiveRate = Number(inputs.adhesiveRate) || 0;
  const skirtingRate = Number(inputs.skirtingRate) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const tiles = ceilInt((area * (1 + wastagePct)) / tileSize);
  const boxes = ceilInt(tiles / piecesPerBox);
  const skirting = perimeter;

  const material = boxes * boxPrice + area * adhesiveRate + skirting * skirtingRate;
  const labour = area * labourRate;
  const cost = material + labour;
  const price = cost / (1 - marginPct);

  return {
    tiles,
    boxes,
    skirting: round2(skirting),
    material: round2(material),
    labour: round2(labour),
    cost: round2(cost),
    price: round2(price),
  };
}

export default { calculate };
