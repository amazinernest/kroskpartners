import Link from 'next/link';
import { count, desc, eq, gte, max } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Badge, PageTitle, card, statusTone } from '@/components/admin/fields';
import { formatDateTime } from '@/lib/format';
import { mailConfigured } from '@/lib/email';

export const metadata = { title: 'Overview' };

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [[newE], [week], [pub], [drafts], [quotesAt], recent] = await Promise.all([
    db.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.status, 'NEW')),
    db.select({ n: count() }).from(schema.enquiries).where(gte(schema.enquiries.createdAt, weekAgo)),
    db.select({ n: count() }).from(schema.articles).where(eq(schema.articles.status, 'PUBLISHED')),
    db.select({ n: count() }).from(schema.articles).where(eq(schema.articles.status, 'DRAFT')),
    db.select({ at: max(schema.marketQuotes.updatedAt) }).from(schema.marketQuotes),
    db.select().from(schema.enquiries).orderBy(desc(schema.enquiries.createdAt)).limit(6),
  ]);
  const stale = quotesAt.at ? Date.now() - new Date(quotesAt.at).getTime() > 3 * 864e5 : true;
  const tiles = [
    { k: 'New enquiries', v: newE.n, href: '/admin/enquiries?status=NEW' },
    { k: 'Received in 7 days', v: week.n, href: '/admin/enquiries' },
    { k: 'Published insights', v: pub.n, href: '/admin/articles' },
    { k: 'Drafts', v: drafts.n, href: '/admin/articles?status=DRAFT' },
  ];
  return (
    <>
      <PageTitle title={`Good to see you, ${user.name.split(' ')[0]}`} sub="Here’s what needs attention on the website." />
      {denied && <p className="mb-6 rounded-sm bg-[#fbe9e4] px-4 py-3 text-sm text-down">That area is restricted to administrators.</p>}
      {!mailConfigured() && <p className="mb-6 rounded-sm bg-[#fdf1d8] px-4 py-3 text-sm text-[#8a5a00]">Email alerts are off: SMTP is not configured, so new enquiries are only visible here. See README → Email notifications.</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.k} href={t.href} className={`${card} p-6 transition-shadow hover:shadow-card`}>
            <p className="text-sm text-slate">{t.k}</p>
            <p className="num mt-3 text-[2.6rem] leading-none tracking-[-0.04em]">{t.v}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className={`${card} p-6`} aria-labelledby="recent">
          <div className="flex items-center justify-between">
            <h2 id="recent" className="text-lg tracking-[-0.02em]">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm underline underline-offset-2">View all</Link>
          </div>
          {recent.length === 0 ? <p className="mt-6 text-slate">No enquiries yet. Submissions from the contact form and RFQ form will appear here.</p> : (
            <ul className="mt-4 divide-y divide-rule">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 hover:bg-paper/60">
                    <Badge tone={statusTone(e.status)}>{e.status.replace('_', ' ')}</Badge>
                    <span className="font-medium">{e.institution}</span>
                    <span className="text-sm text-slate">{e.kind === 'RFQ' ? 'RFQ' : 'Enquiry'} · {e.desk}</span>
                    <span className="ml-auto text-xs text-slate">{formatDateTime(e.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={`${card} p-6`} aria-labelledby="levels">
          <h2 id="levels" className="text-lg tracking-[-0.02em]">Indicative levels</h2>
          <p className="mt-2 text-sm text-slate">Last confirmed {quotesAt.at ? formatDateTime(quotesAt.at) : 'never'}.</p>
          {stale && <p className="mt-4 rounded-sm bg-[#fdf1d8] px-3 py-2 text-sm text-[#8a5a00]">Levels are more than 3 days old. Update or re-confirm them so the homepage ticker stays credible.</p>}
          <Link href="/admin/market" className="mt-5 inline-flex min-h-11 items-center rounded-sm bg-ink px-5 text-sm text-white">Update levels</Link>
        </section>
      </div>
    </>
  );
}
