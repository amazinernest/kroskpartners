import { sql } from 'drizzle-orm';
import { db, dbConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Uptime check: reports whether the site can reach its database (no data or secrets are returned). */
export async function GET() {
  if (!dbConfigured()) return Response.json({ ok: false, database: 'not configured' }, { status: 503 });
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: 'connected' });
  } catch (err) {
    const e = err as Error & { cause?: Error & { code?: string } };
    const msg = e.cause ? `${e.cause.code ?? ''} ${e.cause.message}` : (e.message ?? 'error');
    return Response.json({ ok: false, database: 'unreachable', reason: msg.replace(/postgres(ql)?:\/\/[^\s]+/g, '[url]').slice(0, 160) }, { status: 503 });
  }
}
