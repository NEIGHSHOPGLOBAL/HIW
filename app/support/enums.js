/**
 * Enumerations shared by validation + services — must match the frontend exactly.
 */

export const ROOM_TYPES = ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining', 'outdoor', 'other'];

export const STYLE_IDS = ['modern', 'minimal', 'luxury', 'industrial', 'scandinavian', 'bohemian', 'traditional', 'contemporary'];

export const COLOUR_PALETTES = ['neutral', 'warm', 'cool', 'bold', 'earthy', 'pastel', 'monochrome', 'green'];

export const MATERIALS = ['wood', 'marble', 'stone', 'metal', 'glass', 'fabric', 'leather', 'rattan', 'concrete'];

export const MOODS = ['calm', 'vibrant', 'classy', 'simple', 'cozy', 'cosy', 'bright', 'dramatic', 'elegant', 'playful'];

export const BUDGETS = ['budget', 'mid', 'premium', 'luxury'];

export const LAYOUTS = ['keep', 'suggest', 'ai', 'reimagine'];

export const UPLOAD_TYPES = ['room_photo', 'room_map', 'reference'];

export const JOB_STATUSES = ['queued', 'processing', 'completed', 'failed'];

export const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ADMIN_ROLES = ['super_admin', 'moderator', 'support'];

export const LEAD_STATUSES = ['new', 'contacted', 'in_discussion', 'shortlisted', 'won', 'closed', 'archived'];

export const CALC_TOOL_KEYS = [
  'rooms', 'kitchen', 'wardrobe', 'ply', 'ceiling', 'paint', 'flooring',
  'electrical', 'boq', 'quotation', 'fee', 'margin', 'packages', 'rates', 'dashboard',
];
