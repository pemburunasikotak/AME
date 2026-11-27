import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function initDatabase() {
  console.log('[DB Init] Verifying database schema and initial data...');

  try {
    // 1. users
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(190) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(80) NOT NULL DEFAULT 'Naval Architect / Marine Engineer',
        company VARCHAR(160) NULL,
        phone VARCHAR(40) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // 2. calculation_history
    await query(`
      CREATE TABLE IF NOT EXISTS calculation_history (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        title VARCHAR(190) NOT NULL,
        method VARCHAR(80) NOT NULL,
        snapshot TEXT NULL,
        payload_json JSON NULL,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_history_user_saved (user_id, saved_at DESC),
        CONSTRAINT fk_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // 3. integrated_projects
    await query(`
      CREATE TABLE IF NOT EXISTS integrated_projects (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        name VARCHAR(190) NOT NULL,
        schema_version VARCHAR(60) NOT NULL DEFAULT 'arus.integrated.design.v21',
        workspace_json JSON NOT NULL,
        fields_json JSON NOT NULL,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_project_name (user_id, name),
        CONSTRAINT fk_project_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // 4. engine_catalog
    await query(`
      CREATE TABLE IF NOT EXISTS engine_catalog (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        external_id VARCHAR(120) NOT NULL UNIQUE,
        brand VARCHAR(120) NOT NULL,
        model VARCHAR(160) NOT NULL,
        application VARCHAR(60) NOT NULL DEFAULT 'PROPULSION',
        kw DECIMAL(10, 2) NOT NULL DEFAULT 0,
        rpm DECIMAL(10, 2) NOT NULL DEFAULT 0,
        raw_json JSON NOT NULL,
        INDEX idx_engine_brand (brand),
        INDEX idx_engine_power (kw, rpm)
      ) ENGINE=InnoDB;
    `);

    // 5. contact_messages
    await query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NULL,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL,
        subject VARCHAR(190) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_contact_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);

    // 6. payments
    await query(`
      CREATE TABLE IF NOT EXISTS payments (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        invoice_number VARCHAR(60) NULL UNIQUE,
        plan_name VARCHAR(120) NOT NULL,
        amount_idr INT UNSIGNED NOT NULL,
        qris_reference VARCHAR(120) NOT NULL UNIQUE,
        qr_string TEXT NULL,
        status ENUM('pending', 'paid', 'expired') NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        paid_at TIMESTAMP NULL,
        expires_at TIMESTAMP NULL,
        INDEX idx_payments_user (user_id, created_at DESC),
        CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // Seed default engineer
    const demoEmail = 'engineer@arus.marine';
    const existingUsers = await query('SELECT id FROM users WHERE email = ?', [demoEmail]);
    if (existingUsers.length === 0) {
      const hash = await bcrypt.hash('arus2026', 10);
      await query(
        'INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)',
        [demoEmail, 'ARUS Engineer', hash, 'Naval Architect / Marine Engineer']
      );
      console.log(`[DB Init] Created default user: ${demoEmail}`);
    }

    // Seed engine catalog if empty
    const countRows = await query('SELECT COUNT(*) as count FROM engine_catalog');
    const count = Number(countRows[0]?.count || 0);

    if (count === 0) {
      const catalogPath = path.resolve(__dirname, '../data/ig-engine-catalog.json');
      if (fs.existsSync(catalogPath)) {
        const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
        const rated = Array.isArray(catalog.rated) ? catalog.rated : [];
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
        }
        console.log(`[DB Init] Seeded ${rated.length} diesel engines into engine_catalog.`);
      }
    }

    console.log('[DB Init] Database schema check completed successfully.');
  } catch (err) {
    console.error('[DB Init Error] Failed to initialize database schema:', err.message);
  }
}
