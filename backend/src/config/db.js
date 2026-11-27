import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

function buildPoolOptions() {
  const connectionUri = process.env.DATABASE_URL || process.env.MYSQL_URL;

  // Cloud SSL auto-detection
  const isCloudHost = (host) =>
    host && !['127.0.0.1', 'localhost', '::1'].includes(host.toLowerCase());

  const forceSsl = process.env.DB_SSL === 'true';
  const disableSsl = process.env.DB_SSL === 'false';

  if (connectionUri) {
    const url = new URL(connectionUri);
    const needSsl = !disableSsl && (forceSsl || isCloudHost(url.hostname));

    return {
      uri: connectionUri,
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
      queueLimit: 0,
      ssl: needSsl ? { rejectUnauthorized: false } : undefined
    };
  }

  const host = process.env.DB_HOST || '127.0.0.1';
  const needSsl = !disableSsl && (forceSsl || isCloudHost(host));

  return {
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'arus_marine',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
    queueLimit: 0,
    ssl: needSsl ? { rejectUnauthorized: false } : undefined
  };
}

const pool = mysql.createPool(buildPoolOptions());

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function checkConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}

export default pool;
