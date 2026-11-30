/**
 * Calculator registry — maps CALC_TOOL_KEYS (see app/support/enums.js) to the
 * pure calculation function for that tool. The service layer should always
 * go through this map (`CALCULATORS[toolKey](inputs)`) rather than importing
 * individual tool modules directly, so adding a new tool is a one-line change.
 */

import rooms from './rooms.js';
import kitchen from './kitchen.js';
import wardrobe from './wardrobe.js';
import ply from './ply.js';
import ceiling from './ceiling.js';
import paint from './paint.js';
import flooring from './flooring.js';
import electrical from './electrical.js';
import boq from './boq.js';
import quotation from './quotation.js';
import fee from './fee.js';
import margin from './margin.js';
import packages from './packages.js';
import rates from './rates.js';
import dashboard from './dashboard.js';

export const CALCULATORS = {
  rooms: rooms.calculate,
  kitchen: kitchen.calculate,
  wardrobe: wardrobe.calculate,
  ply: ply.calculate,
  ceiling: ceiling.calculate,
  paint: paint.calculate,
  flooring: flooring.calculate,
  electrical: electrical.calculate,
  boq: boq.calculate,
  quotation: quotation.calculate,
  fee: fee.calculate,
  margin: margin.calculate,
  packages: packages.calculate,
  rates: rates.calculate,
  dashboard: dashboard.calculate,
};

export default CALCULATORS;
