/**
 * Main-site visual language — the ivory/sand/taupe/brown/ink palette and
 * Playfair Display + DM Sans fonts already used by Header.js, Footer.js and
 * the AI Design Studio wizard (hiw-studio CSS in AIDesignStudioFlow.js).
 * Pulled into one module so new auth/credits/profile/history screens don't
 * re-duplicate the same literal hex values. Deliberately separate from
 * theme.js's COLORS token set, which the other "professional" screens use.
 */

export const SITE_COLORS = {
  ivory: '#F5F1EA',
  sand: '#E7DED1',
  taupe: '#B69A7A',
  brown: '#665747',
  ink: '#252521',
  muted: '#77736C',
  white: '#FFFDFA',
  line: 'rgba(37,37,33,0.13)',
  danger: '#A34838',
  success: '#5C7A5C',
  warning: '#B8872E',
};

export const SITE_FONTS = {
  display: 'Playfair Display',
  body: 'DM Sans',
};

/** Mirrors theme.js's TYPE shape so screens can be ported mechanically —
 * display weights are 400 (thin serif, matching the landing page's h1/h2),
 * body bold is 700 (matching the site's button/label weight). */
export const SITE_TYPE = {
  displayLg: { fontFamily: SITE_FONTS.display, fontWeight: '400', fontSize: 40, lineHeight: 48 },
  displayMd: { fontFamily: SITE_FONTS.display, fontWeight: '400', fontSize: 32, lineHeight: 40 },
  displaySm: { fontFamily: SITE_FONTS.display, fontWeight: '400', fontSize: 24, lineHeight: 32 },
  body: { fontFamily: SITE_FONTS.body, fontWeight: '400', fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: SITE_FONTS.body, fontWeight: '500', fontSize: 16, lineHeight: 24 },
  bodySemibold: { fontFamily: SITE_FONTS.body, fontWeight: '700', fontSize: 16, lineHeight: 24 },
  small: { fontFamily: SITE_FONTS.body, fontWeight: '400', fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: SITE_FONTS.body, fontWeight: '400', fontSize: 12, lineHeight: 16 },
};

/** Flat/square by default (editorial look) — only CTA buttons get the
 * landing page's 3px corner; chips, cards and inputs stay square. */
export const SITE_RADIUS = { card: 0, input: 0, chip: 0, btn: 3, image: 0 };

export default { SITE_COLORS, SITE_FONTS, SITE_TYPE, SITE_RADIUS };
