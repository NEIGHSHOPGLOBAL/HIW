/**
 * Seeder: imports the curated "products" catalogue (20 items) from the frozen
 * export in olddata/ — see olddata/README.txt. Images are served from our own
 * /uploads/catalog so GeminiService can read them as local files for
 * product-aware generation (IMAGE_ENGINE.md §6.2) — never hotlinking a
 * third-party CDN for something fed into an external AI API.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize } from '../../config/db.js';
import { appUrl } from '../../config/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, '../../olddata/products_with_local_images.json');

export default async function seed() {
  await sequelize.authenticate();
  const queryInterface = sequelize.getQueryInterface();

  const [existing] = await sequelize.query("SELECT id FROM products LIMIT 1");
  if (existing.length) return;

  if (!fs.existsSync(dataFile)) {
    console.warn('  [products seeder] olddata/products_with_local_images.json not found — skipping.');
    return;
  }

  const rows = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const inserts = rows
    .filter((r) => r.local_image_path) // every seed row has one; skip defensively if not
    .map((r) => ({
      category: r.category,
      name: r.name,
      description: r.description,
      price: r.price,
      material: r.material,
      image_url: `${appUrl()}/uploads/catalog/${path.basename(r.local_image_path)}`,
      active: Boolean(r.active),
      created_at: new Date(r.created_at),
      updated_at: new Date(r.updated_at),
    }));

  if (inserts.length) await queryInterface.bulkInsert('products', inserts);
  console.log(`  [products seeder] imported ${inserts.length} catalogue items`);
}
