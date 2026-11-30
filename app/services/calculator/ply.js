/**
 * Tool 04 — Ply & Laminate.
 *
 * Inputs:
 *   sheetSize (sqft, default 32 = 8x4), wastagePct
 *   laminateRatePerSheet, edgeBandRatePerLength, fixingsPct
 *   cutList: [{ length, breadth, qty, edgeLength }]
 *
 * Formulas:
 *   pieceArea        = L x B (per piece)
 *   totalPieceArea   = Sum(pieceArea x qty)
 *   plySheets        = ROUNDUP(totalPieceArea x (1 + wastagePct) / sheetSize)
 *   laminateSheets   = ROUNDUP(totalPieceArea x (1 + wastagePct) / sheetSize)  (same cut list)
 *   edgeBandLength    = Sum(edgeLength x qty)
 *   plyCost          = plySheets x plyRatePerSheet (if provided)
 *   laminateCost     = laminateSheets x laminateRatePerSheet
 *   edgeBandCost     = edgeBandLength x edgeBandRatePerLength
 *   fixingsCost      = (plyCost + laminateCost) x fixingsPct
 *   materialCost     = plyCost + laminateCost + edgeBandCost + fixingsCost
 */

import { round2, ceilInt } from './util.js';

const DEFAULT_SHEET_SIZE = 32; // 8ft x 4ft

export function calculate(inputs = {}) {
  const sheetSize = Number(inputs.sheetSize) || DEFAULT_SHEET_SIZE;
  const wastagePct = Number(inputs.wastagePct) || 0;
  const plyRatePerSheet = Number(inputs.plyRatePerSheet) || 0;
  const laminateRatePerSheet = Number(inputs.laminateRatePerSheet) || 0;
  const edgeBandRatePerLength = Number(inputs.edgeBandRatePerLength) || 0;
  const fixingsPct = Number(inputs.fixingsPct) || 0;

  const cutList = Array.isArray(inputs.cutList) ? inputs.cutList : [];

  let totalPieceArea = 0;
  let edgeBandLength = 0;
  const pieces = cutList.map((piece) => {
    const length = Number(piece.length) || 0;
    const breadth = Number(piece.breadth) || 0;
    const qty = Number(piece.qty) || 0;
    const edgeLength = Number(piece.edgeLength) || 0;
    const pieceArea = length * breadth;
    totalPieceArea += pieceArea * qty;
    edgeBandLength += edgeLength * qty;
    return { length, breadth, qty, edgeLength, pieceArea: round2(pieceArea) };
  });

  const wastedArea = totalPieceArea * (1 + wastagePct);
  const plySheets = ceilInt(wastedArea / sheetSize);
  const laminateSheets = ceilInt(wastedArea / sheetSize);

  const plyCost = plySheets * plyRatePerSheet;
  const laminateCost = laminateSheets * laminateRatePerSheet;
  const edgeBandCost = edgeBandLength * edgeBandRatePerLength;
  const fixingsCost = (plyCost + laminateCost) * fixingsPct;
  const materialCost = plyCost + laminateCost + edgeBandCost + fixingsCost;

  return {
    pieces,
    totalPieceArea: round2(totalPieceArea),
    plySheets,
    laminateSheets,
    edgeBandLength: round2(edgeBandLength),
    plyCost: round2(plyCost),
    laminateCost: round2(laminateCost),
    edgeBandCost: round2(edgeBandCost),
    fixingsCost: round2(fixingsCost),
    materialCost: round2(materialCost),
    costPerSqft: totalPieceArea > 0 ? round2(materialCost / totalPieceArea) : 0,
  };
}

export default { calculate };
