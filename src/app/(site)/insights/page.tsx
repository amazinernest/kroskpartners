import Link from 'next/link';
import type { Metadata } from 'next';
import { Search, X } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { ArticleCard } from '@/components/insights/ArticleCard';
import { getArticleCategories, getArticles } from '@/lib/queries';

export const revalidate = 300;

type SP = Promise<{ q?: string; category?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Boolean(sp.q || sp.category || (sp.page && sp.page !== '1'));
  return {
    title: sp.category ? `${sp.category} — Insights` : 'Insights',
    description: 'Market commentary from the Krosk Partners trading floor on Nigerian bonds, Treasury Bills, monetary policy and sovereign borrowing.',
    alternates: { canonical: '/insights' },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

const qs = (p: Record<string, string | number | undefined>) => {
  const u = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => v !== undefined && v !== '' && !(k === 'page' && Number(v) === 1) && u.set(k, String(v)));
  const s = u.toString();
  return s ? `/insights?${s}` : '/insights';
};

export default async function InsightsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().slice(0, 80);
  const category = sp.category?.slice(0, 80);
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const [{ items, total, pages }, categories] = await Promise.all([getArticles({ q, category, page }), getArticleCategories()]);
  const [lead, ...rest] = items;

  return (
    <>
      <PageHero
        tag="Insights"
        crumbs={[{ name: 'Insights', path: '/insights' }]}
        title={<>Notes from the <span className="serif-accent text-emerald">trading floor.</span></>}
        intro={<p>Commentary on auctions, policy and curve moves, written by the people working the orders.</p>}
      />

      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-label="Articles" data-header-theme="light">
        <div className="container-x">
          <div className="flex flex-col gap-4 border-y border-rule py-5 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Categories" className="no-scrollbar -mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">
              {[undefined, ...categories].map((c) => {
                const on = (c ?? '') === (category ?? '');
                return (
                  <Link key={c ?? 'all'} href={qs({ q, category: c })} aria-current={on ? 'page' : undefined} scroll={false}
                    className={`shrink-0 rounded-sm px-3.5 py-2 text-sm transition-colors ${on ? 'bg-ink text-white' : 'hover:bg-paper-2'}`}>
                    {c ?? 'All'}
                  </Link>
                );
              })}
            </nav>
            <form role="search" action="/insights" className="relative w-full lg:w-80">
              {category && <input type="hidden" name="category" value={category} />}
              <label htmlFor="q" className="sr-only">Search insights</label>
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
              <input id="q" name="q" type="search" defaultValue={q} placeholder="Search insights" className="field !min-h-11 pl-10" />
            </form>
          </div>

          {(q || category) && (
            <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate" role="status">
              {total} {total === 1 ? 'article' : 'articles'}{q && <> matching “<span className="text-ink">{q}</span>”</>}{category && <> in <span className="text-ink">{category}</span></>}
              <Link href="/insights" className="inline-flex items-center gap-1 text-ink underline underline-offset-2"><X size={14} aria-hidden="true" />Clear</Link>
            </p>
          )}

          {items.length === 0 ? (
            <div className="mt-16 rounded-sm border border-dashed border-rule p-12 text-center">
              <h2 className="text-h3">Nothing matches that search.</h2>
              <p className="mt-3 text-slate">Try a different term, or browse all insights.</p>
              <Link href="/insights" className="link-u mt-6 inline-block font-medium">View all insights</Link>
            </div>
          ) : (
            <>
              <h2 className="sr-only">{q || category ? 'Matching articles' : 'Latest articles'}</h2>
              <div className="mt-12 grid gap-x-10 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
                {lead && <ArticleCard a={lead} size="lg" priority reveal={false} />}
                <div className="grid content-start gap-12">
                  {rest.slice(0, 2).map((a) => <ArticleCard key={a.id} a={a} reveal={false} />)}
                </div>
              </div>
              {rest.length > 2 && (
                <div className="mt-14 grid gap-x-10 gap-y-14 border-t border-rule pt-14 md:grid-cols-3">
                  {rest.slice(2).map((a) => <ArticleCard key={a.id} a={a} />)}
                </div>
              )}
            </>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-16 flex items-center justify-between border-t border-rule pt-6 text-sm">
              {page > 1 ? <Link href={qs({ q, category, page: page - 1 })} className="link-u inline-block py-2" rel="prev">← Newer</Link> : <span />}
              <span className="num text-slate">Page {page} of {pages}</span>
              {page < pages ? <Link href={qs({ q, category, page: page + 1 })} className="link-u inline-block py-2" rel="next">Older →</Link> : <span />}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
