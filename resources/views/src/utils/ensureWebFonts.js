/**
 * Inject HIW web fonts as early as possible (module load), not after first paint.
 * Avoids @import-inside-<style> delays that leave the studio headline misaligned
 * until a refresh (when fonts are already cached).
 */

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap';

export function ensureWebFonts() {
  if (typeof document === 'undefined') return;

  const preconnectId = 'hiw-fonts-preconnect';
  if (!document.getElementById(preconnectId)) {
    const preconnect = document.createElement('link');
    preconnect.id = preconnectId;
    preconnect.rel = 'preconnect';
    preconnect.href = 'https://fonts.googleapis.com';
    document.head.appendChild(preconnect);

    const gstatic = document.createElement('link');
    gstatic.rel = 'preconnect';
    gstatic.href = 'https://fonts.gstatic.com';
    gstatic.crossOrigin = 'anonymous';
    document.head.appendChild(gstatic);
  }

  const id = 'hiw-google-fonts';
  if (!document.getElementById(id)) {
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }
}

// Run on import so fonts start loading before first studio/professional paint.
ensureWebFonts();

export default ensureWebFonts;
