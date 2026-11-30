#!/usr/bin/env node
/**
 * Golden-check test script for the Smart Calculator pure engine.
 * Run with: node scripts/test-calculator.mjs
 *
 * Verifies Tools 01 (rooms), 02 (kitchen), 06 (paint) and 10 (quotation)
 * reproduce the exact golden numbers from the blueprint spec, plus a basic
 * self-consistency check for Tool 09 (boq) and a smoke test for every other
 * tool so a crash anywhere surfaces immediately.
 */

import assert from 'node:assert/strict';
import { CALCULATORS } from '../app/services/calculator/index.js';

let passCount = 0;
function check(label, actual, expected) {
  assert.deepStrictEqual(actual, expected, `${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  passCount += 1;
}

// ---------------------------------------------------------------------------
// Tool 01 — Room Area & Walls
// ---------------------------------------------------------------------------
const roomsInput = {
  doorHeight: 7,
  doorWidth: 3,
  windowHeight: 4,
  windowWidth: 4,
  rooms: [
    { name: 'Living room', length: 16, breadth: 13, height: 10, doors: 1, windows: 2 },
    { name: 'Dining', length: 11, breadth: 10, height: 10, doors: 0, windows: 1 },
    { name: 'Kitchen', length: 10, breadth: 8, height: 10, doors: 1, windows: 1 },
    { name: 'Master bedroom', length: 14, breadth: 12, height: 10, doors: 2, windows: 2 },
    { name: 'Bedroom 2', length: 12, breadth: 11, height: 10, doors: 2, windows: 1 },
    { name: 'Bedroom 3', length: 11, breadth: 10, height: 10, doors: 1, windows: 1 },
    { name: 'Foyer', length: 6, breadth: 5, height: 10, doors: 1, windows: 0 },
    { name: 'Balcony', length: 10, breadth: 5, height: 10, doors: 1, windows: 0 },
  ],
};

const roomsResult = CALCULATORS.rooms(roomsInput);

const expectedRooms = [
  { name: 'Living room', floorArea: 208, perimeter: 58, grossWall: 580, netWall: 527 },
  { name: 'Dining', floorArea: 110, perimeter: 42, grossWall: 420, netWall: 404 },
  { name: 'Kitchen', floorArea: 80, perimeter: 36, grossWall: 360, netWall: 323 },
  { name: 'Master bedroom', floorArea: 168, perimeter: 52, grossWall: 520, netWall: 446 },
  { name: 'Bedroom 2', floorArea: 132, perimeter: 46, grossWall: 460, netWall: 402 },
  { name: 'Bedroom 3', floorArea: 110, perimeter: 42, grossWall: 420, netWall: 383 },
  { name: 'Foyer', floorArea: 30, perimeter: 22, grossWall: 220, netWall: 199 },
  { name: 'Balcony', floorArea: 50, perimeter: 30, grossWall: 300, netWall: 279 },
];

expectedRooms.forEach((expected, i) => {
  const actual = roomsResult.rooms[i];
  check(`rooms[${i}].floorArea (${expected.name})`, actual.floorArea, expected.floorArea);
  check(`rooms[${i}].perimeter (${expected.name})`, actual.perimeter, expected.perimeter);
  check(`rooms[${i}].grossWall (${expected.name})`, actual.grossWall, expected.grossWall);
  check(`rooms[${i}].netWall (${expected.name})`, actual.netWall, expected.netWall);
});

check('rooms totals.carpetArea', roomsResult.totals.carpetArea, 888);
check('rooms totals.totalWallLength', roomsResult.totals.totalWallLength, 328);
check('rooms totals.grossWallArea', roomsResult.totals.grossWallArea, 3280);
check('rooms totals.netWallArea', roomsResult.totals.netWallArea, 2963);
check('rooms totals.largestRoom', roomsResult.totals.largestRoom, 'Living room');

console.log('PASS: Tool 01 (rooms) — all golden values matched');

// ---------------------------------------------------------------------------
// Tool 02 — Modular Kitchen
// ---------------------------------------------------------------------------
const kitchenResult = CALCULATORS.kitchen({
  layout: 'L-shape',
  baseRft: 14,
  wallRft: 10,
  tallUnits: 1,
  baseRate: 4200,
  wallRate: 3200,
  tallRate: 28000,
  cornerExtra: 6500,
  counterDepth: 2,
  counterRate: 450,
  hardwareTotal: 68700,
  labourPct: 0.08,
  marginPct: 0.25,
});

check('kitchen.cornerUnits', kitchenResult.cornerUnits, 1);
check('kitchen.cabinets', kitchenResult.cabinets, 125300);
check('kitchen.countertop', kitchenResult.countertop, 12600);
check('kitchen.material', kitchenResult.material, 206600);
check('kitchen.labour', kitchenResult.labour, 16528);
check('kitchen.cost', kitchenResult.cost, 223128);
check('kitchen.price', kitchenResult.price, 298000);
check('kitchen.margin', kitchenResult.margin, 74872);

console.log('PASS: Tool 02 (kitchen) — all golden values matched');

// ---------------------------------------------------------------------------
// Tool 06 — Paint & Wallpaper
// ---------------------------------------------------------------------------
const paintResult = CALCULATORS.paint({
  wallArea: 2963,
  ceilingArea: 888,
  featureWallSqft: 120,
  coats: 2,
  coveragePerLitre: 110,
  canSize: 10,
  paintRate: 380,
  primerCoverage: 120,
  primerRate: 220,
  puttyCoverage: 12,
  puttyRate: 26,
  wallpaperRollCovers: 57,
  wallpaperRate: 2200,
  wallpaperWastagePct: 0.15,
  paintLabourPerSqft: 14,
  wallpaperFixingPerRoll: 350,
  marginPct: 0.2,
});

check('paint.areaToPaint', paintResult.areaToPaint, 3731);
check('paint.paintLitres', paintResult.paintLitres, 68);
check('paint.cans', paintResult.cans, 7);
check('paint.paintCost', paintResult.paintCost, 26600);
check('paint.primerCost', paintResult.primerCost, 7040);
check('paint.puttyCost', paintResult.puttyCost, 6162);
check('paint.wallpaperRolls', paintResult.wallpaperRolls, 3);
check('paint.wallpaperCost', paintResult.wallpaperCost, 6600);
check('paint.material', paintResult.material, 46402);
check('paint.labour', paintResult.labour, 53284);
check('paint.cost', paintResult.cost, 99686);
check('paint.price', paintResult.price, 125000);

console.log('PASS: Tool 06 (paint) — all golden values matched');

// ---------------------------------------------------------------------------
// Tool 10 — Client Quotation
// ---------------------------------------------------------------------------
const quotationResult = CALCULATORS.quotation({
  boqAmount: 423000, // kitchen price 298000 + paint price 125000
  contingencyPct: 0.03,
  discountPct: 0.05,
  gstPct: 0.18,
  extraItemsTotal: 165000,
  stageShares: [0.1, 0.4, 0.4, 0.1],
});

check('quotation.contingencyAmount', quotationResult.contingencyAmount, 12690);
check('quotation.grossAmount', quotationResult.grossAmount, 600690);
check('quotation.discountAmount', quotationResult.discountAmount, 30034.5);
check('quotation.taxableValue', quotationResult.taxableValue, 570655.5);
check('quotation.gstAmount', quotationResult.gstAmount, 102717.99);
check('quotation.grandTotal', quotationResult.grandTotal, 673373);
check('quotation.stageAmounts[0]', quotationResult.stageAmounts[0], 67337.3);
check('quotation.stageAmounts[1]', quotationResult.stageAmounts[1], 269349.2);
check('quotation.stageAmounts[2]', quotationResult.stageAmounts[2], 269349.2);
check('quotation.stageAmounts[3]', quotationResult.stageAmounts[3], 67337.3);

console.log('PASS: Tool 10 (quotation) — all golden values matched');

// ---------------------------------------------------------------------------
// Tool 09 — Full Home BOQ (no official golden table — self-consistency check)
// ---------------------------------------------------------------------------
const boqResult = CALCULATORS.boq({
  carpetArea: 888,
  contingencyPct: 0.03,
  gstPct: 0.18,
  lines: [
    { room: 'Kitchen', item: 'Modular kitchen', qty: 1, rate: 298000, sourceTool: 'kitchen' },
    { room: 'General', item: 'Paint & wallpaper', qty: 1, rate: 125000, sourceTool: 'paint' },
    { room: 'Living room', item: 'False ceiling', qty: 1, rate: 45000, sourceTool: 'manual' },
  ],
});

check('boq.boqTotal', boqResult.boqTotal, 468000);
check('boq.roomsAddUpCheck', boqResult.roomsAddUpCheck, true);
assert.ok(boqResult.grandTotal > boqResult.beforeGST, 'boq.grandTotal should be greater than beforeGST once GST is applied');
passCount += 1;

console.log('PASS: Tool 09 (boq) — self-consistency check passed');

// ---------------------------------------------------------------------------
// Smoke test every remaining tool so a crash anywhere surfaces immediately.
// ---------------------------------------------------------------------------
const smokeInputs = {
  wardrobe: {
    hingedRate: 1500,
    slidingRate: 1800,
    loftRate: 900,
    loftHeight: 2,
    labourPct: 0.1,
    marginPct: 0.2,
    wardrobes: [{ width: 8, height: 7, shutterType: 'sliding', loft: true, internalsCost: 12000 }],
  },
  ply: {
    sheetSize: 32,
    wastagePct: 0.1,
    plyRatePerSheet: 2800,
    laminateRatePerSheet: 1500,
    edgeBandRatePerLength: 20,
    fixingsPct: 0.02,
    cutList: [{ length: 8, breadth: 2, qty: 4, edgeLength: 16 }],
  },
  ceiling: {
    materialRate: 60,
    labourRate: 30,
    boardSize: 8,
    wastagePct: 0.05,
    areaPerDownlight: 20,
    lightRate: 250,
    coveRate: 80,
    ledRate: 120,
    marginPct: 0.2,
    rooms: [{ name: 'Living room', area: 208, coveLength: 58, lightCount: 10 }],
  },
  flooring: {
    area: 208,
    perimeter: 58,
    tileSize: 4,
    piecesPerBox: 2,
    boxPrice: 900,
    wastagePct: 0.1,
    labourRate: 25,
    adhesiveRate: 15,
    skirtingRate: 40,
    marginPct: 0.2,
  },
  electrical: {
    lightRate: 600,
    fanRate: 800,
    socket6ARate: 350,
    socket16ARate: 500,
    acPointRate: 2500,
    tvPointRate: 1200,
    profileLightRate: 300,
    dbLumpSum: 15000,
    labourSharePct: 0.2,
    marginPct: 0.15,
    rooms: [{ name: 'Living room', light: 6, fan: 2, socket6A: 4, socket16A: 1, acPoint: 1, tvPoint: 1, profileLightRft: 10 }],
  },
  fee: {
    basis: 'percent',
    percentValue: 0.08,
    ratePerSqft: 40,
    fixedFee: 50000,
    includedVisits: 6,
    extraVisits: 2,
    ratePerVisit: 1500,
    gstPct: 0.18,
    projectValue: 600000,
    carpetArea: 888,
  },
  margin: {
    overheadPct: 0.1,
    targetMarginPct: 0.2,
    supervisorMonthlySalary: 40000,
    projectDurationMonths: 3,
    heads: [
      { name: 'Kitchen', materialCost: 206600, labourCost: 16528, quotedPrice: 298000 },
      { name: 'Paint', materialCost: 46402, labourCost: 53284, quotedPrice: 125000 },
    ],
  },
  packages: {
    carpetArea: 888,
    gstPct: 0.18,
    actualBOQTotal: 468000,
    packages: [
      { name: 'Basic', componentRates: { kitchen: 200, wardrobe: 150, flooring: 80, paint: 40 }, roundStep: 1000 },
      { name: 'Premium', componentRates: { kitchen: 300, wardrobe: 220, flooring: 120, paint: 60 }, roundStep: 1000 },
      { name: 'Luxury', componentRates: { kitchen: 450, wardrobe: 320, flooring: 180, paint: 90 }, roundStep: 1000 },
    ],
  },
  rates: {
    increasePct: 0.05,
    roundStep: 10,
    items: [{ toolKey: 'kitchen_base_rate', label: 'Base unit rate', currentRate: 4200, monthlyVolume: 500, marketMin: 4000, marketMax: 5000 }],
  },
  dashboard: {
    carpetArea: 888,
    roomsCount: 8,
    boqTotal: 468000,
    quotationGrandTotal: 673373,
    kitchenResults: kitchenResult,
    feeResults: { feeBeforeGST: 48000, feeWithGST: 56640 },
  },
};

for (const [toolKey, toolInputs] of Object.entries(smokeInputs)) {
  const result = CALCULATORS[toolKey](toolInputs);
  assert.ok(result && typeof result === 'object', `${toolKey} should return an object`);
  passCount += 1;
}

console.log(`PASS: smoke test for wardrobe/ply/ceiling/flooring/electrical/fee/margin/packages/rates/dashboard`);

console.log(`\nAll checks passed (${passCount} assertions). PASS`);
