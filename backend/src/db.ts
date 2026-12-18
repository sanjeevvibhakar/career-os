import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import type { EnvConfig } from './config/env.js';

/**
 * Creates a PostgreSQL connection pool when a connection string is configured,
 * or returns `null` to run in DB-less mode.
 */
export function createDbPool(connectionString?: string): Pool | null {
  const normalized = connectionString?.trim();
  if (!normalized) {
    return null;
  }

  const useSsl =
    !normalized.includes('localhost') &&
    !normalized.includes('127.0.0.1') &&
    !normalized.includes('sslmode=disable');

  return new Pool({
    connectionString: normalized,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });
}

/**
 * Initializes PostgreSQL tables, applies idempotent column migrations, and seeds
 * the owner account when the `users` table is empty.
 */
export async function initDb(pool: Pool | null, env: EnvConfig): Promise<void> {
  if (!pool) {
    if (env.nodeEnv !== 'test') {
      console.log('⚡ No PostgreSQL DATABASE_URL found. Running in resilient in-memory mode.');
    }
    return;
  }

  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'OWNER',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(32) NOT NULL DEFAULT 'OWNER';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

      CREATE TABLE IF NOT EXISTS sync_modules (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        module_key VARCHAR(40) NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        payload JSONB NOT NULL,
        payload_hash VARCHAR(64) NOT NULL,
        device_label VARCHAR(64),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, module_key)
      );
    `);

    if (env.ownerEmail && env.ownerPassword) {
      const countRes = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM users');
      const userCount = Number(countRes.rows[0]?.count ?? 0);

      if (userCount === 0) {
        const passwordHash = await bcrypt.hash(env.ownerPassword, 12);
        await client.query(
          `INSERT INTO users (email, password_hash, name, role)
           VALUES ($1, $2, $3, 'OWNER')
           ON CONFLICT (email) DO NOTHING`,
          [env.ownerEmail.toLowerCase(), passwordHash, env.ownerName]
        );
      }
    }

    if (env.nodeEnv !== 'test') {
      console.log('✓ PostgreSQL tables initialized and ready.');
    }
  } finally {
    client.release();
  }
}
