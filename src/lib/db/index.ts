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
    console.warn('[db] DATABASE_URL is not set, so database features are unavailable until it is configured.');
    return new Pool({ max: 1, connectionTimeoutMillis: 1000 });
  }
  return new Pool({ ...pgConnection(url), max: Number(process.env.DATABASE_POOL_MAX ?? 5) });
}

/**
 * Builds pg connection options from a URL. Hosted providers (Supabase, Neon, RDS…) need TLS;
 * the `sslmode` query parameter is removed so it cannot override these options.
 */
export function pgConnection(url: string) {
  const u = new URL(url);
  const sslmode = u.searchParams.get('sslmode');
  u.searchParams.delete('sslmode');
  const local = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  const wantSsl = sslmode ? sslmode !== 'disable' : !local || process.env.DATABASE_SSL === 'true';
  return { connectionString: u.toString(), ssl: wantSsl ? { rejectUnauthorized: false } : undefined };
}

// Reuse one pool across hot reloads in development
const pool = globalThis.__kroskPool ?? createPool();
if (process.env.NODE_ENV !== 'production') globalThis.__kroskPool = pool;

export const db = drizzle(pool, { schema });
export { schema };

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);
