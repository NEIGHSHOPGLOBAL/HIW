/**
 * Design Job Store Request — validation rules for POST /api/design-jobs.
 */

import { ROOM_TYPES, STYLE_IDS, COLOUR_PALETTES, MATERIALS, MOODS, BUDGETS, LAYOUTS } from '../../support/enums.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isEnumArray(v, allowed) {
  return Array.isArray(v) && v.length > 0 && v.every((item) => allowed.includes(item));
}

export function validateDesignJobStore(req) {
  const body = req.body || {};
  const errors = [];

  if (!isNonEmptyString(body.roomPhotoAssetId)) {
    errors.push({ field: 'roomPhotoAssetId', message: 'roomPhotoAssetId is required', code: 'VALIDATION_ERROR' });
  }
  if (body.roomMapAssetId !== undefined && body.roomMapAssetId !== null && !isNonEmptyString(body.roomMapAssetId)) {
    errors.push({ field: 'roomMapAssetId', message: 'roomMapAssetId must be a non-empty string when provided', code: 'VALIDATION_ERROR' });
  }

  if (!ROOM_TYPES.includes(body.roomType)) {
    errors.push({ field: 'roomType', message: 'Invalid roomType', code: 'VALIDATION_ERROR' });
  } else if (body.roomType === 'other' && !isNonEmptyString(body.roomTypeOther)) {
    errors.push({ field: 'roomTypeOther', message: 'roomTypeOther is required when roomType is other', code: 'VALIDATION_ERROR' });
  }

  if (!STYLE_IDS.includes(body.styleId)) {
    errors.push({ field: 'styleId', message: 'Invalid styleId', code: 'VALIDATION_ERROR' });
  }

  const prefs = body.preferences || {};
  if (!isEnumArray(prefs.colourPalettes, COLOUR_PALETTES)) {
    errors.push({ field: 'preferences.colourPalettes', message: 'At least one valid colour palette is required', code: 'VALIDATION_ERROR' });
  }
  if (prefs.customColorHex !== undefined && prefs.customColorHex !== null && !/^#[0-9a-f]{6}$/i.test(prefs.customColorHex)) {
    errors.push({ field: 'preferences.customColorHex', message: 'customColorHex must be a 6-digit hex colour (e.g. #8A6D4F)', code: 'VALIDATION_ERROR' });
  }
  if (!isEnumArray(prefs.materials, MATERIALS)) {
    errors.push({ field: 'preferences.materials', message: 'At least one valid material is required', code: 'VALIDATION_ERROR' });
  }
  if (!MOODS.includes(prefs.mood)) {
    errors.push({ field: 'preferences.mood', message: 'Invalid mood', code: 'VALIDATION_ERROR' });
  }
  if (!BUDGETS.includes(prefs.budget)) {
    errors.push({ field: 'preferences.budget', message: 'Invalid budget', code: 'VALIDATION_ERROR' });
  }
  if (!LAYOUTS.includes(prefs.layout)) {
    errors.push({ field: 'preferences.layout', message: 'Invalid layout', code: 'VALIDATION_ERROR' });
  }
  if (prefs.notes !== undefined && prefs.notes !== null && String(prefs.notes).length > 1000) {
    errors.push({ field: 'preferences.notes', message: 'notes must be at most 1000 characters', code: 'VALIDATION_ERROR' });
  }

  if (body.options?.conceptCount !== undefined) {
    const n = Number(body.options.conceptCount);
    if (!Number.isInteger(n) || n < 1 || n > 4) {
      errors.push({ field: 'options.conceptCount', message: 'conceptCount must be an integer between 1 and 4', code: 'VALIDATION_ERROR' });
    }
  }

  if (!req.userId && !UUID_RE.test(body.sessionId || '')) {
    errors.push({ field: 'sessionId', message: 'sessionId (UUID) is required when no auth token is present', code: 'VALIDATION_ERROR' });
  }

  return errors;
}

export default validateDesignJobStore;
