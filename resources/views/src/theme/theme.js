/**
 * Home Interiors World design system — blueprint sheet 11 (UI / UX Design System).
 * Calm, premium, editorial feel: image-first, generous whitespace, smooth motion.
 *
 * Palette verified against the ui-ux-pro-max design-intelligence skill's
 * "Home Decoration & Interior Design" and "Architecture / Interior" colour
 * matches, and the "Nature Distilled" style profile (explicitly best-for
 * home decor) — warm charcoal/stone neutrals + gold/terracotta accent,
 * rather than the earlier green-coded "spa/wellness" direction. Typography
 * (Playfair Display / Inter) was independently confirmed as that same
 * skill's top "Classic Elegant" pairing for this product category, so it's
 * unchanged.
 */

export const COLORS = {
  primary: '#2B2420', // warm charcoal (umber) — headings, dark surfaces, nav
  primaryDark: '#1C1712',
  accent: '#B8875A', // warm gold — text/labels over dark or photo backgrounds only (passes 4.5:1 on #2B2420; drop to accentDark on light surfaces)
  accentDark: '#7D562F', // deep gold-brown — text/labels over light surfaces (passes 4.5:1 on background/white)
  accent2: '#A8601B', // amber/terracotta — CTA buttons (passes 4.5:1 with white text) and link-style text on light surfaces
  background: '#FAF6F1', // warm off-white page background
  surface: '#FFFFFF',
  surfaceBorder: '#EDE7DD',
  ink: '#211C17',
  inkMuted: '#6F655A',
  success: '#2E7D5B',
  warning: '#E0A526',
  danger: '#C0392B',
  dark: {
    surface: '#19140F',
    background: '#120E0A',
    text: '#F3ECE2',
  },
};

export const FONTS = {
  display: "'Playfair Display', Georgia, serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

export const TYPE = {
  displayLg: { fontFamily: FONTS.display, fontWeight: '600', fontSize: 40, lineHeight: 48 },
  displayMd: { fontFamily: FONTS.display, fontWeight: '600', fontSize: 32, lineHeight: 40 },
  displaySm: { fontFamily: FONTS.display, fontWeight: '600', fontSize: 24, lineHeight: 32 },
  body: { fontFamily: FONTS.body, fontWeight: '400', fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: FONTS.body, fontWeight: '500', fontSize: 16, lineHeight: 24 },
  bodySemibold: { fontFamily: FONTS.body, fontWeight: '600', fontSize: 16, lineHeight: 24 },
  small: { fontFamily: FONTS.body, fontWeight: '400', fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: FONTS.body, fontWeight: '400', fontSize: 12, lineHeight: 16 },
};

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48, huge: 64 };

export const RADIUS = { card: 16, input: 12, chip: 999, image: 20 };

export const SHADOW = {
  card: {
    shadowColor: '#2B2420',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  cardHover: {
    shadowColor: '#2B2420',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 5,
  },
};

export const BREAKPOINTS = { sm: 480, md: 768, lg: 1024, xl: 1280 };

export const MAX_WIDTH = 1280;

/** Indian-grouping ₹ formatting used across calculator and product prices. */
export function formatINR(value) {
  const n = Math.round(Number(value) || 0);
  return `₹${n.toLocaleString('en-IN')}`;
}

export default { COLORS, FONTS, TYPE, SPACE, RADIUS, SHADOW, BREAKPOINTS, MAX_WIDTH, formatINR };
