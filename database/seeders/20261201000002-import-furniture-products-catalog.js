/**
 * Seeder: imports the affiliate "furniture_products" catalogue from the frozen
 * export in olddata/ — see olddata/README.txt. 16 of the 101 scraped rows are
 * discarded: the scraper hit Pepperfry's anti-bot session-check endpoint
 * instead of a real product page for those, so they have no real name, price
 * or image (name literally reads "Imported furniture product https://...
 * headsescall.html"). Importing fabricated-looking product data would violate
 * IMAGE_ENGINE.md §12 ("Do not fabricate ... product specifications").
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize } from '../../config/db.js';
import { appUrl } from '../../config/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, '../../olddata/furniture_products_with_local_images.json');

export default async function seed() {
  await sequelize.authenticate();
  const queryInterface = sequelize.getQueryInterface();

  const [existing] = await sequelize.query("SELECT id FROM furniture_products LIMIT 1");
  if (existing.length) return;

  if (!fs.existsSync(dataFile)) {
    console.warn('  [furniture-products seeder] olddata/furniture_products_with_local_images.json not found — skipping.');
    return;
  }

  const rows = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const good = rows.filter((r) => r.local_image_path && !String(r.name || '').startsWith('Imported furniture product'));
  const skipped = rows.length - good.length;

  const inserts = good.map((r) => ({
    name: r.name,
    description: r.description,
    category: r.category,
    color: r.color,
    material: r.material,
    style: r.style,
    price: r.price,
    image_url: `${appUrl()}/uploads/catalog/${path.basename(r.local_image_path)}`,
    product_url: r.product_url,
    affiliate_url: r.affiliate_url,
    merchant: r.merchant || 'Pepperfry',
    source: r.source || 'url_scrape',
    is_active: Boolean(r.is_active),
    last_synced_at: r.last_synced_at ? new Date(r.last_synced_at) : new Date(),
  }));

  if (inserts.length) await queryInterface.bulkInsert('furniture_products', inserts);
  console.log(`  [furniture-products seeder] imported ${inserts.length} products, skipped ${skipped} invalid scrape artifact(s)`);
}
