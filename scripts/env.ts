import fs from 'node:fs';

/** Minimal .env loader for CLI scripts (Next.js loads .env itself at runtime). */
export function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m || process.env[m[1]] !== undefined) continue;
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

/** pg options for CLI scripts: TLS for any non-local host (Supabase, Neon, RDS…), sslmode stripped. */
export function pgOptions(url = process.env.DATABASE_URL ?? '') {
  if (!url) throw new Error('DATABASE_URL is not set');
  const u = new URL(url);
  const sslmode = u.searchParams.get('sslmode');
  u.searchParams.delete('sslmode');
  const local = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  const ssl = sslmode ? sslmode !== 'disable' : !local;
  return { connectionString: u.toString(), ssl: ssl ? { rejectUnauthorized: false } : undefined };
}
