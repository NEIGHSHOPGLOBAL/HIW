/**
 * Injects a <style> block once per id — used for web-only CSS (keyframes,
 * marquees) that React Native's StyleSheet can't express. No-op off web.
 */

import { Platform } from 'react-native';

const injected = new Set();

export function injectWebCss(id, css) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  if (injected.has(id)) return;
  injected.add(id);
  const style = document.createElement('style');
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
}

export default injectWebCss;
