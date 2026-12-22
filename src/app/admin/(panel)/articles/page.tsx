import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { Badge, PageTitle, card } from '@/components/admin/fields';
import { formatDate } from '@/lib/format';

export const metadata = { title: 'Insights' };

export default async function Articles({ searchParams }: { searchParams: Promise<{ status?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const rows = await db.select().from(schema.articles).where(sp.status === 'DRAFT' || sp.status === 'PUBLISHED' ? eq(schema.articles.status, sp.status) : undefined).orderBy(desc(schema.articles.updatedAt));
  return (
    <>
      <PageTitle title="Insights" sub="Articles published on /insights.">
        <Link href="/admin/articles/new" className="inline-flex min-h-11 items-center rounded-sm bg-ink px-5 text-sm text-white">New article</Link>
      </PageTitle>
      {sp.deleted && <p className="mb-4 rounded-sm bg-[#e6f4ea] px-4 py-3 text-sm text-emerald" role="status">Article deleted.</p>}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-rule text-slate"><tr><th className="p-4 font-normal">Title</th><th className="p-4 font-normal">Status</th><th className="p-4 font-normal">Category</th><th className="p-4 font-normal">Published</th><th className="p-4 font-normal">Updated</th></tr></thead>
          <tbody className="divide-y divide-rule">
            {rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate">No articles yet.</td></tr>}
            {rows.map((a) => {
              const scheduled = a.status === 'PUBLISHED' && a.publishedAt && a.publishedAt > new Date();
              return (
                <tr key={a.id} className="hover:bg-paper/60">
                  <td className="p-4"><Link href={`/admin/articles/${a.id}`} className="font-medium hover:underline">{a.title}</Link><span className="block text-xs text-slate">/insights/{a.slug}</span></td>
                  <td className="p-4"><Badge tone={a.status === 'PUBLISHED' ? (scheduled ? 'amber' : 'green') : 'slate'}>{scheduled ? 'Scheduled' : a.status.toLowerCase()}</Badge></td>
                  <td className="p-4">{a.category}</td>
                  <td className="p-4 text-slate">{formatDate(a.publishedAt) || 'Not published'}</td>
                  <td className="p-4 text-slate">{formatDate(a.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
