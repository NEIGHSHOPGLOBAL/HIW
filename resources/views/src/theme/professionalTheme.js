/**
 * Professional directory visual language.
 * Kept separate from the core HIW theme so the main homepage hero remains unchanged.
 */
import { resolveMediaUrl } from '../utils/resolveApiUrl';

export const PRO_COLORS = {
  navy: '#0B1F4D',
  blue: '#0132A0',
  blueBright: '#014FE0',
  sky: '#DCEBF5',
  orange: '#EF7B13',
  orangeSoft: '#FFF1E5',
  page: '#F7F9FC',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#64748B',
  border: '#D6E1F8',
  green: '#1DA851',
};

export const PRO_TYPE = {
  display: { fontFamily: 'Poppins, Arial, sans-serif', fontWeight: '700' },
  body: { fontFamily: 'Poppins, Arial, sans-serif' },
};

export const PRO_SHADOW = {
  card: {
    shadowColor: '#0B1F4D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
};

export function professionalMediaUrl(value) {
  return resolveMediaUrl(value);
}

export default { PRO_COLORS, PRO_TYPE, PRO_SHADOW, professionalMediaUrl };
