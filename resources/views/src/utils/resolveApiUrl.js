import Constants from 'expo-constants';

/**
 * Resolve the API base URL for web/native.
 * Expo web export often omits `extra.apiUrl`, so on a real host we use same-origin `/api`.
 */
export function resolveApiUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const host = window.location.hostname || '';
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `${window.location.origin}/api`;
    }
  }
  return Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000/api';
}

export function resolveMediaUrl(value) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const path = value.startsWith('/') ? value : `/${value}`;
  if (typeof window !== 'undefined' && window.location?.origin) {
    const host = window.location.hostname || '';
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `${window.location.origin}${path}`;
    }
  }
  const api = resolveApiUrl().replace(/\/api\/?$/, '');
  return `${api}${path}`;
}

export default resolveApiUrl;
