/**
 * Tool 05 — False Ceiling.
 *
 * Inputs:
 *   type, materialRate, labourRate (by type — caller resolves the right pair)
 *   boardSize (sqft), wastagePct
 *   areaPerDownlight, lightRate, coveRate, ledRate, marginPct
 *   rooms: [{ name, area, coveLength, lightCount }]
 *
 * Formulas (summed across rooms):
 *   boards   = ROUNDUP(area x (1 + wastagePct) / boardSize)
 *   lights   = Sum(lightCount)  [or area / areaPerDownlight if lightCount omitted]
 *   material = area x materialRate + lights x lightRate + coveLength x ledRate
 *   labour   = area x labourRate + coveLength x coveRate
 *   cost     = material + labour
 *   price    = ROUNDUP(cost / (1 - marginPct) / 500) x 500
 */

import { round2, ceilInt, ceilToStep } from './util.js';

const PRICE_ROUND_STEP = 500;

export function calculate(inputs = {}) {
  const materialRate = Number(inputs.materialRate) || 0;
  const labourRate = Number(inputs.labourRate) || 0;
  const boardSize = Number(inputs.boardSize) || 1;
  const wastagePct = Number(inputs.wastagePct) || 0;
  const areaPerDownlight = Number(inputs.areaPerDownlight) || 0;
  const lightRate = Number(inputs.lightRate) || 0;
  const coveRate = Number(inputs.coveRate) || 0;
  const ledRate = Number(inputs.ledRate) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const rooms = Array.isArray(inputs.rooms) ? inputs.rooms : [];

  let totalArea = 0;
  let totalCoveLength = 0;
  let totalLights = 0;

  const roomResults = rooms.map((room) => {
    const area = Number(room.area) || 0;
    const coveLength = Number(room.coveLength) || 0;
    const lightCount = room.lightCount !== undefined && room.lightCount !== null
      ? Number(room.lightCount)
      : (areaPerDownlight > 0 ? Math.round(area / areaPerDownlight) : 0);

    totalArea += area;
    totalCoveLength += coveLength;
    totalLights += lightCount;

    const boards = ceilInt((area * (1 + wastagePct)) / boardSize);
    return { name: room.name || 'Room', area, coveLength, lightCount, boards };
  });

  const boards = ceilInt((totalArea * (1 + wastagePct)) / boardSize);
  const material = totalArea * materialRate + totalLights * lightRate + totalCoveLength * ledRate;
  const labour = totalArea * labourRate + totalCoveLength * coveRate;
  const cost = material + labour;
  const price = ceilToStep(cost / (1 - marginPct), PRICE_ROUND_STEP);

  return {
    rooms: roomResults,
    boards,
    lights: totalLights,
    coveLength: round2(totalCoveLength),
    area: round2(totalArea),
    material: round2(material),
    labour: round2(labour),
    cost: round2(cost),
    price,
  };
}

export default { calculate };
