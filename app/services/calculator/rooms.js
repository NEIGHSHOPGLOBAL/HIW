/**
 * Tool 01 — Room Area & Walls.
 *
 * Inputs:
 *   doorHeight, doorWidth, windowHeight, windowWidth — global door/window sizes (ft)
 *   rooms: [{ name, length, breadth, height, doors, windows }]
 *
 * Per room:
 *   floorArea    = L x B
 *   perimeter    = 2(L+B)
 *   grossWall    = 2(L+B) x H
 *   doorArea     = doors x (doorHeight x doorWidth)
 *   windowArea   = windows x (windowHeight x windowWidth)
 *   netWall      = grossWall - doorArea - windowArea
 *   ceilingArea  = floorArea
 *
 * Totals: carpet area (sum floor), net wall area (sum), ceiling area (sum),
 * total wall length (sum perimeter), rooms count, largest room (by floor area).
 */

import { round2 } from './util.js';

export function calculate(inputs = {}) {
  const doorHeight = Number(inputs.doorHeight) || 0;
  const doorWidth = Number(inputs.doorWidth) || 0;
  const windowHeight = Number(inputs.windowHeight) || 0;
  const windowWidth = Number(inputs.windowWidth) || 0;
  const doorArea = doorHeight * doorWidth;
  const windowArea = windowHeight * windowWidth;

  const rooms = Array.isArray(inputs.rooms) ? inputs.rooms : [];

  const roomResults = rooms.map((room) => {
    const length = Number(room.length) || 0;
    const breadth = Number(room.breadth) || 0;
    const height = Number(room.height) || 0;
    const doors = Number(room.doors) || 0;
    const windows = Number(room.windows) || 0;

    const floorArea = length * breadth;
    const perimeter = 2 * (length + breadth);
    const grossWall = perimeter * height;
    const netWall = grossWall - doors * doorArea - windows * windowArea;
    const ceilingArea = floorArea;

    return {
      name: room.name || 'Room',
      length,
      breadth,
      height,
      doors,
      windows,
      floorArea: round2(floorArea),
      perimeter: round2(perimeter),
      grossWall: round2(grossWall),
      netWall: round2(netWall),
      ceilingArea: round2(ceilingArea),
    };
  });

  const totals = roomResults.reduce(
    (acc, r) => {
      acc.carpetArea += r.floorArea;
      acc.netWallArea += r.netWall;
      acc.ceilingArea += r.ceilingArea;
      acc.totalWallLength += r.perimeter;
      acc.grossWallArea += r.grossWall;
      return acc;
    },
    { carpetArea: 0, netWallArea: 0, ceilingArea: 0, totalWallLength: 0, grossWallArea: 0 }
  );

  const largestRoom = roomResults.reduce(
    (largest, r) => (!largest || r.floorArea > largest.floorArea ? r : largest),
    null
  );

  return {
    doorArea: round2(doorArea),
    windowArea: round2(windowArea),
    rooms: roomResults,
    totals: {
      carpetArea: round2(totals.carpetArea),
      netWallArea: round2(totals.netWallArea),
      ceilingArea: round2(totals.ceilingArea),
      totalWallLength: round2(totals.totalWallLength),
      grossWallArea: round2(totals.grossWallArea),
      roomsCount: roomResults.length,
      largestRoom: largestRoom ? largestRoom.name : null,
    },
  };
}

export default { calculate };
