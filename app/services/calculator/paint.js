/**
 * Tool 06 — Paint & Wallpaper.
 *
 * Inputs: wallArea, ceilingArea (totals from Tool 01), featureWallSqft (wallpapered,
 * subtracted from paintable wall), coats, coveragePerLitrePerCoat, canSize (litre),
 * paintRate (per litre), primerCoverage (sqft/litre), primerRate (per litre),
 * puttyCoverage (sqft/kg), puttyRate (per kg), wallpaperRollCovers (sqft/roll),
 * wallpaperRate (per roll), wallpaperWastagePct, paintLabourPerSqft,
 * wallpaperFixingPerRoll, marginPct.
 *
 * --- Rounding order (reverse-engineered against the blueprint's golden numbers;
 *     see scripts/test-calculator.mjs for the exact fixture) ---
 *
 *   areaToPaint     = max(0, wallArea - featureWallSqft) + ceilingArea
 *   netPaintWall    = max(0, wallArea - featureWallSqft)   <- putty only covers walls,
 *                                                              not the ceiling, and not
 *                                                              the wallpapered feature wall
 *   paintLitres     = ROUNDUP(areaToPaint x coats / coveragePerLitre)
 *   cans            = ROUNDUP(paintLitres / canSize)
 *   paintCost       = cans x canSize x paintRate   <- actual spend is on whole cans
 *                      purchased, NOT on the (smaller) litres figure; litres x rate
 *                      under-counts what the client is actually billed for.
 *   primerLitres    = ROUNDUP(areaToPaint / primerCoverage)
 *   primerCost      = primerLitres x primerRate
 *   puttyKg         = ROUNDUP(netPaintWall / puttyCoverage)
 *   puttyCost       = puttyKg x puttyRate
 *   wallpaperRolls  = ROUNDUP(featureWallSqft x (1 + wastagePct) / rollCovers)
 *   wallpaperCost   = wallpaperRolls x wallpaperRate
 *   labour          = areaToPaint x paintLabourPerSqft + wallpaperRolls x wallpaperFixingPerRoll
 *   material        = paintCost + primerCost + puttyCost + wallpaperCost
 *   cost            = material + labour
 *   price           = ROUNDUP(cost / (1 - marginPct) / 1000) x 1000
 *
 * Golden check (wallArea=2963, ceilingArea=888, featureWall=120, coats=2,
 * coveragePerLitre=110, canSize=10, paintRate=380, primerCoverage=120, primerRate=220,
 * puttyCoverage=12, puttyRate=26, wallpaperRollCovers=57, wallpaperRate=2200,
 * wallpaperWastage=0.15, paintLabourPerSqft=14, wallpaperFixingPerRoll=350, margin=0.2):
 *   areaToPaint=3731, paintLitres=68, cans=7, paintCost=26600, primerCost=7040,
 *   puttyCost=6162, wallpaperRolls=3, wallpaperCost=6600, material=46402,
 *   labour=53284, cost=99686, price=125000.
 */

import { round2, ceilInt, ceilToStep, nonNegative } from './util.js';

const PRICE_ROUND_STEP = 1000;

export function calculate(inputs = {}) {
  const wallArea = Number(inputs.wallArea) || 0;
  const ceilingArea = Number(inputs.ceilingArea) || 0;
  const featureWallSqft = Number(inputs.featureWallSqft) || 0;
  const coats = Number(inputs.coats) || 1;
  const coveragePerLitre = Number(inputs.coveragePerLitre) || 1;
  const canSize = Number(inputs.canSize) || 1;
  const paintRate = Number(inputs.paintRate) || 0;
  const primerCoverage = Number(inputs.primerCoverage) || 1;
  const primerRate = Number(inputs.primerRate) || 0;
  const puttyCoverage = Number(inputs.puttyCoverage) || 1;
  const puttyRate = Number(inputs.puttyRate) || 0;
  const wallpaperRollCovers = Number(inputs.wallpaperRollCovers) || 1;
  const wallpaperRate = Number(inputs.wallpaperRate) || 0;
  const wallpaperWastagePct = Number(inputs.wallpaperWastagePct) || 0;
  const paintLabourPerSqft = Number(inputs.paintLabourPerSqft) || 0;
  const wallpaperFixingPerRoll = Number(inputs.wallpaperFixingPerRoll) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const netPaintWall = nonNegative(wallArea - featureWallSqft);
  const areaToPaint = netPaintWall + ceilingArea;

  const paintLitres = ceilInt((areaToPaint * coats) / coveragePerLitre);
  const cans = ceilInt(paintLitres / canSize);
  const paintCost = cans * canSize * paintRate;

  const primerLitres = ceilInt(areaToPaint / primerCoverage);
  const primerCost = primerLitres * primerRate;

  const puttyKg = ceilInt(netPaintWall / puttyCoverage);
  const puttyCost = puttyKg * puttyRate;

  const wallpaperRolls = ceilInt((featureWallSqft * (1 + wallpaperWastagePct)) / wallpaperRollCovers);
  const wallpaperCost = wallpaperRolls * wallpaperRate;

  const labour = areaToPaint * paintLabourPerSqft + wallpaperRolls * wallpaperFixingPerRoll;
  const material = paintCost + primerCost + puttyCost + wallpaperCost;
  const cost = material + labour;
  const price = ceilToStep(cost / (1 - marginPct), PRICE_ROUND_STEP);

  return {
    areaToPaint: round2(areaToPaint),
    netPaintWall: round2(netPaintWall),
    paintLitres,
    cans,
    paintCost: round2(paintCost),
    primerLitres,
    primerCost: round2(primerCost),
    puttyKg,
    puttyCost: round2(puttyCost),
    wallpaperRolls,
    wallpaperCost: round2(wallpaperCost),
    labour: round2(labour),
    material: round2(material),
    cost: round2(cost),
    price,
  };
}

export default { calculate };
