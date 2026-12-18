/** Creates (or resets the password of) an ADMIN user from ADMIN_* env vars or CLI args. */
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import * as schema from '../src/lib/db/schema';
import { loadEnv } from './env';

loadEnv();
async function main() {
  const [emailArg, nameArg, passArg] = process.argv.slice(2);
  const email = (emailArg ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const name = nameArg ?? process.env.ADMIN_NAME ?? 'Administrator';
  const password = passArg ?? process.env.ADMIN_PASSWORD ?? '';
  if (!email || password.length < 12) throw new Error('Provide ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  if (existing) {
    await db.update(schema.users).set({ passwordHash, role: 'ADMIN', active: true, updatedAt: new Date() }).where(eq(schema.users.id, existing.id));
    console.log(`Updated admin ${email}`);
  } else {
    await db.insert(schema.users).values({ email, name, passwordHash, role: 'ADMIN' });
    console.log(`Created admin ${email}`);
  }
  await pool.end();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
