const path = require('path');
let dotenv;
try {
  dotenv = require('dotenv');
} catch (e) {
  dotenv = { config: () => {} };
}

const rootDir = path.join(__dirname, '..', '..');
dotenv.config({ path: path.join(rootDir, '.env') });

const env = process.env;
const trim = (v) => (v || '').trim();

module.exports = ({ config }) => ({
  ...config,
  name: trim(env.EXPO_PUBLIC_APP_NAME) || config?.name || 'Home Interiors World',
  slug: trim(env.EXPO_PUBLIC_APP_SLUG) || config?.slug || 'home-interiors-world',
  version: trim(env.EXPO_PUBLIC_APP_VERSION) || config?.version || '1.0.0',
  platforms: ['ios', 'android', 'web'],
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  scheme: trim(env.EXPO_PUBLIC_APP_SCHEME) || 'homeinteriorsworld',
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  extra: {
    apiUrl: trim(env.EXPO_PUBLIC_API_URL) || 'http://localhost:3000/api',
  },
});
