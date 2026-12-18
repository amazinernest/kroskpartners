import { and, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const cell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  if (!(await getSessionUser())) return new Response('Unauthorised', { status: 401 });
  const sp = new URL(req.url).searchParams;
  const where: SQL[] = [];
  const status = sp.get('status');
  if (status && ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'].includes(status)) where.push(eq(schema.enquiries.status, status as 'NEW'));
  const kind = sp.get('kind');
  if (kind === 'RFQ' || kind === 'CONTACT') where.push(eq(schema.enquiries.kind, kind));
  const q = sp.get('q');
  if (q) { const like = `%${q.replace(/[%_]/g, '')}%`; where.push(or(ilike(schema.enquiries.institution, like), ilike(schema.enquiries.name, like), ilike(schema.enquiries.email, like))!); }
  const rows = await db.select().from(schema.enquiries).where(where.length ? and(...where) : undefined).orderBy(desc(schema.enquiries.createdAt)).limit(10000);
  const cols = ['reference', 'createdAt', 'kind', 'status', 'institution', 'name', 'email', 'phone', 'category', 'desk', 'mandate', 'notional', 'message', 'internalNotes'] as const;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="krosk-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
}
