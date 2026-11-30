/**
 * Regenerate Design Request — validation for POST /api/design-jobs/:jobId/designs/:designId/regenerate.
 */

import { STYLE_IDS, COLOUR_PALETTES, MATERIALS, MOODS, BUDGETS, LAYOUTS } from '../../support/enums.js';

export function validateRegenerateDesign(req) {
  const body = req.body || {};
  const errors = [];

  if (body.styleId !== undefined && !STYLE_IDS.includes(body.styleId)) {
    errors.push({ field: 'styleId', message: 'Invalid styleId', code: 'VALIDATION_ERROR' });
  }

  const prefs = body.preferences || {};
  if (prefs.colourPalettes !== undefined && (!Array.isArray(prefs.colourPalettes) || !prefs.colourPalettes.every((c) => COLOUR_PALETTES.includes(c)))) {
    errors.push({ field: 'preferences.colourPalettes', message: 'Invalid colourPalettes', code: 'VALIDATION_ERROR' });
  }
  if (prefs.customColorHex !== undefined && prefs.customColorHex !== null && !/^#[0-9a-f]{6}$/i.test(prefs.customColorHex)) {
    errors.push({ field: 'preferences.customColorHex', message: 'customColorHex must be a 6-digit hex colour', code: 'VALIDATION_ERROR' });
  }
  if (prefs.materials !== undefined && (!Array.isArray(prefs.materials) || !prefs.materials.every((m) => MATERIALS.includes(m)))) {
    errors.push({ field: 'preferences.materials', message: 'Invalid materials', code: 'VALIDATION_ERROR' });
  }
  if (prefs.mood !== undefined && !MOODS.includes(prefs.mood)) {
    errors.push({ field: 'preferences.mood', message: 'Invalid mood', code: 'VALIDATION_ERROR' });
  }
  if (prefs.budget !== undefined && !BUDGETS.includes(prefs.budget)) {
    errors.push({ field: 'preferences.budget', message: 'Invalid budget', code: 'VALIDATION_ERROR' });
  }
  if (prefs.layout !== undefined && !LAYOUTS.includes(prefs.layout)) {
    errors.push({ field: 'preferences.layout', message: 'Invalid layout', code: 'VALIDATION_ERROR' });
  }

  return errors;
}

export default validateRegenerateDesign;
