/**
 * Tool 08 — Electrical Points.
 *
 * Inputs: rates for light / fan / socket6A / socket16A / acPoint / tvPoint,
 * profileLightRate (per rft), dbLumpSum, labourSharePct, marginPct;
 * points by room: [{ name, light, fan, socket6A, socket16A, acPoint, tvPoint, profileLightRft }]
 *
 * Formulas:
 *   pointsValue = Sum(count x rate) + profileRft x profileLightRate
 *   labour      = pointsValue x labourSharePct
 *   material    = pointsValue x (1 - labourSharePct) + dbLumpSum
 *   cost        = pointsValue + dbLumpSum
 *   price       = cost / (1 - marginPct)
 */

import { round2 } from './util.js';

const POINT_TYPES = ['light', 'fan', 'socket6A', 'socket16A', 'acPoint', 'tvPoint'];

export function calculate(inputs = {}) {
  const rates = {
    light: Number(inputs.lightRate) || 0,
    fan: Number(inputs.fanRate) || 0,
    socket6A: Number(inputs.socket6ARate) || 0,
    socket16A: Number(inputs.socket16ARate) || 0,
    acPoint: Number(inputs.acPointRate) || 0,
    tvPoint: Number(inputs.tvPointRate) || 0,
  };
  const profileLightRate = Number(inputs.profileLightRate) || 0;
  const dbLumpSum = Number(inputs.dbLumpSum) || 0;
  const labourSharePct = Number(inputs.labourSharePct) || 0;
  const marginPct = Number(inputs.marginPct) || 0;

  const rooms = Array.isArray(inputs.rooms) ? inputs.rooms : [];

  let totalPoints = 0;
  let pointsValue = 0;

  const roomResults = rooms.map((room) => {
    let roomPoints = 0;
    let roomValue = 0;
    for (const type of POINT_TYPES) {
      const count = Number(room[type]) || 0;
      roomPoints += count;
      roomValue += count * rates[type];
    }
    const profileRft = Number(room.profileLightRft) || 0;
    roomValue += profileRft * profileLightRate;

    totalPoints += roomPoints;
    pointsValue += roomValue;

    return { name: room.name || 'Room', points: roomPoints, value: round2(roomValue) };
  });

  const labour = pointsValue * labourSharePct;
  const material = pointsValue * (1 - labourSharePct) + dbLumpSum;
  const cost = pointsValue + dbLumpSum;
  const price = cost / (1 - marginPct);

  return {
    rooms: roomResults,
    totalPoints,
    pointsValue: round2(pointsValue),
    labour: round2(labour),
    material: round2(material),
    cost: round2(cost),
    price: round2(price),
    avgPerPoint: totalPoints > 0 ? round2(price / totalPoints) : 0,
  };
}

export default { calculate };
