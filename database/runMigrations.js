/**
 * Run Migrations.
 */

import dotenv from 'dotenv';
dotenv.config();

import { sequelize } from '../config/db.js';
import { readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const queryInterface = sequelize.getQueryInterface();

  await queryInterface.createTable('schema_migrations', {
    name: { type: 'VARCHAR(255)', primaryKey: true },
    run_at: { type: 'DATETIME', allowNull: false },
  }).catch((err) => {
    if (!/already exists/i.test(err.message)) throw err;
  });

  const [applied] = await sequelize.query('SELECT name FROM schema_migrations');
  const appliedNames = new Set(applied.map((r) => r.name));

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.js')).sort();

  for (const file of files) {
    if (appliedNames.has(file)) continue;

    const mod = await import(pathToFileURL(path.join(migrationsDir, file)).href);
    const migration = mod.default;
    if (typeof migration.up === 'function') {
      await migration.up(queryInterface);
      await sequelize.query('INSERT INTO schema_migrations (name, run_at) VALUES (?, NOW())', { replacements: [file] });
      console.log(`✓ Migrated: ${file}`);
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
