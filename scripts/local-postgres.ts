/**
 * Starts a throwaway local PostgreSQL server for development/testing without
 * installing Postgres system-wide. Data lives in ./.pgdata (git-ignored).
 *   npm run db:local          (leave running in its own terminal)
 * Then use DATABASE_URL=postgres://krosk:krosk@localhost:5433/krosk
 */
import EmbeddedPostgres from 'embedded-postgres';
import path from 'node:path';
import fs from 'node:fs';

const dir = process.env.PGDATA_DIR ?? path.resolve('.pgdata');
const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'krosk', password: 'krosk', port: 5433, persistent: true });

async function main() {
  const fresh = !fs.existsSync(path.join(dir, 'PG_VERSION'));
  if (fresh) await pg.initialise();
  await pg.start();
  if (fresh) await pg.createDatabase('krosk');
  console.log('Local Postgres ready on postgres://krosk:krosk@localhost:5433/krosk  (Ctrl+C to stop)');
  const stop = async () => { await pg.stop(); process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
main().catch((e) => { console.error(e); process.exit(1); });
