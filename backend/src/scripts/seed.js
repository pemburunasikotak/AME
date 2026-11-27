import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pool, { query } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seed() {
  console.log('Seeding ARUS Marine Engineering MySQL database...');

  // 1. Seed default demo engineer account
  const demoEmail = 'engineer@arus.marine';
  const existing = await query('SELECT id FROM users WHERE email = ?', [demoEmail]);
  if (existing.length === 0) {
    const hash = await bcrypt.hash('arus2026', 10);
    await query(
      'INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)',
      [demoEmail, 'ARUS Engineer', hash, 'Naval Architect / Marine Engineer']
    );
    console.log(`Created default user: ${demoEmail}`);
  } else {
    console.log(`Default user already exists: ${demoEmail}`);
  }

  // 2. Seed engine catalog from frontend JSON if available
  const catalogPath = path.resolve(__dirname, '../data/ig-engine-catalog.json');
  if (fs.existsSync(catalogPath)) {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const rated = Array.isArray(catalog.rated) ? catalog.rated : [];
    let count = 0;
    for (const item of rated) {
      await query(
        `INSERT INTO engine_catalog (external_id, brand, model, application, kw, rpm, raw_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           brand = VALUES(brand),
           model = VALUES(model),
           application = VALUES(application),
           kw = VALUES(kw),
           rpm = VALUES(rpm),
           raw_json = VALUES(raw_json)`,
        [
          String(item.id),
          String(item.brand || 'Unknown').slice(0, 120),
          String(item.model || 'Unknown').slice(0, 160),
          String(item.application || 'PROPULSION').slice(0, 60),
          Number(item.kw || 0),
          Number(item.rpm || 0),
          JSON.stringify(item)
        ]
      );
      count++;
    }
    console.log(`Seeded ${count} engine catalog entries into MySQL.`);
  }

  await pool.end();
  console.log('Seed completed.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
