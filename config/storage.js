/**
 * Local-disk storage for uploaded assets and generated design images.
 * Files live under /public so loaders/express.js already serves them statically.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

export const publicDir = path.join(rootDir, 'public');
export const uploadsDir = path.join(publicDir, 'uploads');
export const designsDir = path.join(publicDir, 'designs');

fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(designsDir, { recursive: true });

export const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const toPublicUrl = (relativePath) => `${appUrl()}/${relativePath.replace(/^\/+/, '')}`;

/** Reverse of toPublicUrl — turns a stored asset.url back into an absolute disk path. */
export const toDiskPath = (publicUrl) => path.join(publicDir, publicUrl.replace(`${appUrl()}/`, ''));

export const maxUploadBytes = () => Number(process.env.UPLOAD_MAX_BYTES) || 10 * 1024 * 1024;

const MIME_BY_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

/**
 * Resolves a stored `image_url` back to a local disk path + mime type, but only
 * if it's actually self-hosted (our own appUrl + /uploads/...). Remote/third-party
 * image URLs (e.g. a provider CDN we haven't downloaded) return null — the caller
 * must not try to feed those to an image-generation API as a local file.
 */
export function resolveLocalAsset(publicUrl) {
  const base = `${appUrl()}/`;
  if (!publicUrl || !publicUrl.startsWith(base)) return null;
  const diskPath = toDiskPath(publicUrl);
  if (!fs.existsSync(diskPath)) return null;
  const ext = path.extname(diskPath).toLowerCase();
  return { path: diskPath, mimeType: MIME_BY_EXT[ext] || 'image/jpeg' };
}

export default { publicDir, uploadsDir, designsDir, appUrl, toPublicUrl, toDiskPath, resolveLocalAsset, maxUploadBytes };
