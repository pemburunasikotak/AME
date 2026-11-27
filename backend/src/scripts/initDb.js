import pool from '../config/db.js';
import { initDatabase } from '../config/initDatabase.js';

async function main() {
  await initDatabase();
  await pool.end();
}

main().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
