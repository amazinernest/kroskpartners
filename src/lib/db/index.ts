import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

declare global {
  // eslint-disable-next-line no-var
  var __kroskPool: Pool | undefined;
}

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    // Lets the site build and render (with empty content) before a database is connected.
    console.warn('[db] DATABASE_URL is not set — database features are unavailable until it is configured.');
    return new Pool({ max: 1, connectionTimeoutMillis: 1000 });
  }
  const needsSsl = /sslmode=require/.test(url) || process.env.DATABASE_SSL === 'true';
  return new Pool({
    connectionString: url,
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  });
}

// Reuse one pool across hot reloads in development
const pool = globalThis.__kroskPool ?? createPool();
if (process.env.NODE_ENV !== 'production') globalThis.__kroskPool = pool;

export const db = drizzle(pool, { schema });
export { schema };

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);
