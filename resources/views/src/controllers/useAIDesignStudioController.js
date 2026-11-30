/**
 * Shared constants + pure helpers for the AI Design Studio wizard.
 * The wizard threads one accumulating flat params object through every screen
 * via navigation params (see AppNavigator) — this module is the single source
 * of truth for the enums that back every selector, and for turning the flat
 * params object into the nested JSON body the backend contract expects.
 */

export const ROOM_TYPES = [
  { id: 'living', label: 'Living Room', icon: '🛋️' },
  { id: 'bedroom', label: 'Bedroom', icon: '🛏️' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { id: 'office', label: 'Home Office', icon: '💼' },
  { id: 'bathroom', label: 'Bathroom', icon: '🛁' },
  { id: 'dining', label: 'Dining Room', icon: '🍽️' },
  { id: 'outdoor', label: 'Outdoor Space', icon: '🌿' },
  { id: 'other', label: 'Other', icon: '✨' },
];

export const STYLE_IDS = [
  'modern',
  'minimal',
  'luxury',
  'industrial',
  'scandinavian',
  'bohemian',
  'traditional',
  'contemporary',
];

/** Two-tone representative swatch per style — decorative, not app chrome. */
export const STYLE_SWATCHES = {
  modern: ['#2B2B2B', '#C9C9C9'],
  minimal: ['#F5F3EF', '#B9B2A5'],
  luxury: ['#1C1C1C', '#C8A27A'],
  industrial: ['#4A4A48', '#8C6D4F'],
  scandinavian: ['#F2EFE9', '#9FB8AD'],
  bohemian: ['#A8553C', '#D9A066'],
  traditional: ['#5C3A2E', '#C9A66B'],
  contemporary: ['#3C4A52', '#D8D2C4'],
};

export const COLOUR_PALETTES = [
  { id: 'neutral', label: 'Neutral', hex: '#D8D2C4' },
  { id: 'warm', label: 'Warm', hex: '#D9A066' },
  { id: 'cool', label: 'Cool', hex: '#7FA6B3' },
  { id: 'bold', label: 'Bold', hex: '#C0392B' },
  { id: 'earthy', label: 'Earthy', hex: '#8B6F47' },
  { id: 'pastel', label: 'Pastel', hex: '#F3D1DC' },
  { id: 'monochrome', label: 'Monochrome', hex: '#888888' },
  { id: 'green', label: 'Natural green', hex: '#66745E' },
];

export const MATERIALS = ['wood', 'marble', 'stone', 'metal', 'glass', 'fabric', 'leather', 'rattan', 'concrete'];

export const MOODS = ['calm', 'cosy', 'bright', 'dramatic', 'elegant', 'playful', 'vibrant', 'classy', 'simple', 'cozy'];

export const BUDGETS = ['budget', 'mid', 'premium', 'luxury'];

export const LAYOUTS = [
  { id: 'keep', label: 'Keep Current Layout', helper: 'Preserve current furniture layout' },
  { id: 'suggest', label: 'Suggest a Layout', helper: 'Propose a better layout' },
  { id: 'reimagine', label: 'Reimagine the Layout', helper: 'Freely reimagine furniture arrangement' },
  { id: 'ai', label: "Let AI Decide", helper: 'Let AI decide freely' },
];

export const PROGRESS_TIPS = [
  "Analyzing your room's layout…",
  'Mixing your chosen palette…',
  'Placing furniture that fits the space…',
  'Rendering realistic lighting…',
  'Matching materials to your mood…',
  'Almost there…',
];

export function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function roomTypeLabel(id) {
  return ROOM_TYPES.find((r) => r.id === id)?.label || capitalize(id);
}

export function colourPaletteHex(id) {
  return COLOUR_PALETTES.find((c) => c.id === id)?.hex || '#D8D2C4';
}

/**
 * Build the exact JSON body for POST /api/design-jobs from the wizard's
 * flattened params object.
 */
export function buildDesignJobPayload(params, sessionId) {
  const preferences = {
    colourPalettes: params.colourPalettes || [],
    materials: params.materials || [],
    mood: params.mood,
    budget: params.budget,
    layout: params.layout,
    notes: params.notes || '',
  };
  if (params.customColorHex) preferences.customColorHex = params.customColorHex;

  const payload = {
    roomPhotoAssetId: params.assetId,
    roomType: params.roomType,
    styleId: params.styleId,
    preferences,
    options: { conceptCount: 4 },
    sessionId,
  };
  if (params.roomMapAssetId) payload.roomMapAssetId = params.roomMapAssetId;
  if (params.roomType === 'other') payload.roomTypeOther = params.roomTypeOther;
  return payload;
}

/** localStorage key used to accumulate "My Designs" job history across the session. */
export const MY_JOBS_STORAGE_KEY = 'hiw_my_jobs';

export function appendMyJob(jobId) {
  if (typeof localStorage === 'undefined' || !jobId) return;
  try {
    const raw = localStorage.getItem(MY_JOBS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    if (list.some((j) => j.jobId === jobId)) return; // already recorded
    list.unshift({ jobId, createdAt: new Date().toISOString() });
    localStorage.setItem(MY_JOBS_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch (e) {
    // localStorage can throw in some privacy modes — non-fatal, just skip persistence.
  }
}

export function readMyJobs() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MY_JOBS_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

/**
 * Guest design draft — survives the login/registration detour (user.md §5).
 * JSON-serializable only: the room photo is uploaded as soon as it's chosen
 * (see AIDesignStudioFlowView.js), so the draft stores just the resulting
 * assetId/previewUrl, never a File/Blob.
 */
export const DESIGN_DRAFT_STORAGE_KEY = 'hiw_design_draft';

export function saveDraft(draft) {
  if (typeof localStorage === 'undefined') return;
  try {
    const payload = { ...draft, createdAt: draft.createdAt || new Date().toISOString() };
    localStorage.setItem(DESIGN_DRAFT_STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    // localStorage can throw in some privacy modes — non-fatal.
  }
}

export function readDraft() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DESIGN_DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function clearDraft() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(DESIGN_DRAFT_STORAGE_KEY);
  } catch (e) {
    // non-fatal
  }
}

export default {
  ROOM_TYPES,
  STYLE_IDS,
  STYLE_SWATCHES,
  COLOUR_PALETTES,
  MATERIALS,
  MOODS,
  BUDGETS,
  LAYOUTS,
  PROGRESS_TIPS,
  capitalize,
  roomTypeLabel,
  colourPaletteHex,
  buildDesignJobPayload,
  appendMyJob,
  readMyJobs,
  MY_JOBS_STORAGE_KEY,
  saveDraft,
  readDraft,
  clearDraft,
  DESIGN_DRAFT_STORAGE_KEY,
};
