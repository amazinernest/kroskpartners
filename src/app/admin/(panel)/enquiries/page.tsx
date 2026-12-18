import Link from 'next/link';
import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { Badge, PageTitle, card, statusTone } from '@/components/admin/fields';
import { formatDateTime } from '@/lib/format';

export const metadata = { title: 'Enquiries' };
const PER = 25;
const STATUSES = ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM'] as const;

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; kind?: string; q?: string; page?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: SQL[] = [];
  if (STATUSES.includes(sp.status as never)) where.push(eq(schema.enquiries.status, sp.status as (typeof STATUSES)[number]));
  else where.push(or(eq(schema.enquiries.status, 'NEW'), eq(schema.enquiries.status, 'IN_PROGRESS'), eq(schema.enquiries.status, 'CLOSED'))!);
  if (sp.kind === 'RFQ' || sp.kind === 'CONTACT') where.push(eq(schema.enquiries.kind, sp.kind));
  if (sp.q) {
    const like = `%${sp.q.replace(/[%_]/g, '')}%`;
    where.push(or(ilike(schema.enquiries.institution, like), ilike(schema.enquiries.name, like), ilike(schema.enquiries.email, like), ilike(schema.enquiries.reference, like))!);
  }
  const w = and(...where);
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(schema.enquiries).where(w).orderBy(desc(schema.enquiries.createdAt)).limit(PER).offset((page - 1) * PER),
    db.select({ n: count() }).from(schema.enquiries).where(w),
  ]);
  const pages = Math.max(1, Math.ceil(n / PER));
  const link = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams(Object.entries({ status: sp.status, kind: sp.kind, q: sp.q, ...o }).filter(([, v]) => v) as [string, string][]);
    return `/admin/enquiries${u.size ? `?${u}` : ''}`;
  };
  const exportHref = `/admin/enquiries/export?${new URLSearchParams(Object.entries({ status: sp.status, kind: sp.kind, q: sp.q }).filter(([, v]) => v) as [string, string][])}`;

  return (
    <>
      <PageTitle title="Enquiries & RFQs" sub={`${n} matching`}>
        <a href={exportHref} className="inline-flex min-h-11 items-center rounded-sm bg-card px-5 text-sm ring-1 ring-rule hover:bg-paper">Export CSV</a>
      </PageTitle>
      {sp.deleted && <p className="mb-4 rounded-sm bg-[#e6f4ea] px-4 py-3 text-sm text-emerald" role="status">Enquiry deleted.</p>}
      <div className={`${card} mb-4 flex flex-col gap-3 p-3 lg:flex-row lg:items-center`}>
        <nav aria-label="Status" className="flex flex-wrap gap-1">
          {[undefined, ...STATUSES].map((s) => (
            <Link key={s ?? 'open'} href={link({ status: s, page: undefined })} aria-current={sp.status === s ? 'page' : undefined}
              className={`rounded-sm px-3 py-2 text-sm ${sp.status === s ? 'bg-ink text-white' : 'hover:bg-paper'}`}>{s ? s.replace('_', ' ').toLowerCase() : 'All open'}</Link>
          ))}
        </nav>
        <nav aria-label="Type" className="flex gap-1 lg:ml-4">
          {[undefined, 'RFQ', 'CONTACT'].map((k) => (
            <Link key={k ?? 'any'} href={link({ kind: k, page: undefined })} className={`rounded-sm px-3 py-2 text-sm ${sp.kind === k ? 'bg-paper-2' : 'hover:bg-paper'}`}>{k === 'RFQ' ? 'RFQs' : k === 'CONTACT' ? 'Contact' : 'Any type'}</Link>
          ))}
        </nav>
        <form className="lg:ml-auto" action="/admin/enquiries">
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <label htmlFor="eq" className="sr-only">Search</label>
          <input id="eq" name="q" defaultValue={sp.q} placeholder="Search name, firm, email, ref" className="field !min-h-10 w-full lg:w-72" />
        </form>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-rule text-slate">
            <tr><th className="p-4 font-normal">Received</th><th className="p-4 font-normal">Status</th><th className="p-4 font-normal">Type</th><th className="p-4 font-normal">Institution</th><th className="p-4 font-normal">Contact</th><th className="p-4 font-normal">Desk / topic</th><th className="p-4 font-normal">Ref</th></tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {rows.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate">Nothing here.</td></tr>}
            {rows.map((e) => (
              <tr key={e.id} className="hover:bg-paper/60">
                <td className="whitespace-nowrap p-4 text-slate">{formatDateTime(e.createdAt)}</td>
                <td className="p-4"><Badge tone={statusTone(e.status)}>{e.status.replace('_', ' ')}</Badge></td>
                <td className="p-4">{e.kind === 'RFQ' ? 'RFQ' : 'Contact'}</td>
                <td className="p-4 font-medium"><Link href={`/admin/enquiries/${e.id}`} className="underline-offset-2 hover:underline">{e.institution}</Link></td>
                <td className="p-4">{e.name}<span className="block text-xs text-slate">{e.email ?? e.phone}</span></td>
                <td className="p-4">{e.desk}{e.notional && <span className="block text-xs text-slate">{e.mandate} · {e.notional}</span>}</td>
                <td className="num p-4 text-xs">{e.reference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={link({ page: String(page - 1) })} className="underline">Previous</Link> : <span />}
          <span className="text-slate">Page {page} of {pages}</span>
          {page < pages ? <Link href={link({ page: String(page + 1) })} className="underline">Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
