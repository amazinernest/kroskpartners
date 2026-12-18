import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getArticle, getPublishedSlugs, getRelatedArticles } from '@/lib/queries';
import { formatDate, parseBody, readingMinutes } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import { ArticleCard } from '@/components/insights/ArticleCard';
import { ReadingProgress } from '@/components/insights/ReadingProgress';
import { ShareLinks } from '@/components/insights/ShareLinks';
import { JsonLd, breadcrumbLd } from '@/components/site/JsonLd';
import { RfqButton } from '@/components/site/RfqProvider';
import { SITE } from '@/lib/content/site';

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    return (await getPublishedSlugs()).map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return { title: 'Article not found' };
  const img = a.coverImage ? mediaUrl(a.coverImage) : undefined;
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/insights/${a.slug}` },
    authors: [{ name: a.authorName }],
    openGraph: { type: 'article', title: a.title, description: a.excerpt, publishedTime: a.publishedAt?.toISOString(), authors: [a.authorName], images: img ? [{ url: img, alt: a.coverAlt ?? '' }] : undefined },
  };
}

export default async function ArticlePage({ params }: P) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const related = await getRelatedArticles(a.slug, a.category, 2);
  const blocks = parseBody(a.body);
  const url = `${SITE.url}/insights/${a.slug}`;

  return (
    <article>
      <ReadingProgress />
      <header className="bg-paper" data-header-theme="light">
        <div className="container-x pb-12 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+4.5rem)]">
          <Link href="/insights" className="inline-flex items-center gap-2 py-2 text-sm text-slate hover:text-ink"><ArrowLeft size={15} aria-hidden="true" /> All insights</Link>
          <div className="mt-10 flex flex-wrap items-center gap-3 text-[0.8125rem] text-slate">
            <span className="tag">{a.category}</span>
            {a.deskTag && <span>{a.deskTag}</span>}
          </div>
          <h1 className="title-in mt-6 max-w-[22ch] text-h1">{a.title}</h1>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-rule pt-6">
            <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
              <div><dt className="kicker">Written by</dt><dd className="mt-1 font-medium">{a.authorName}{a.authorRole && <span className="block font-normal text-slate">{a.authorRole}</span>}</dd></div>
              <div><dt className="kicker">Published</dt><dd className="mt-1"><time dateTime={a.publishedAt?.toISOString()}>{formatDate(a.publishedAt)}</time></dd></div>
              <div><dt className="kicker">Reading time</dt><dd className="mt-1">{readingMinutes(a.body)} min</dd></div>
            </dl>
            <ShareLinks url={url} title={a.title} />
          </div>
        </div>
      </header>

      {a.coverImage && (
        <div className="bg-paper" data-header-theme="light">
          <div className="container-x">
            <div className="media-frame relative aspect-[16/9] bg-ink md:aspect-[2/1]">
              <Image src={mediaUrl(a.coverImage)} alt={a.coverAlt ?? ''} fill priority sizes="(min-width:1440px) 1344px, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
      )}

      <div className="section-y-sm bg-paper" data-header-theme="light">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_minmax(0,44rem)_1fr]">
          <div className="hidden lg:block" />
          <div id="article-body">
            {a.pullQuote && (
              <p className="mb-12 border-l-2 border-emerald pl-6 font-serif text-[clamp(1.5rem,2.6vw,2rem)] italic leading-[1.3] text-ink">“{a.pullQuote}”</p>
            )}
            <div className="prose-k">
              {blocks.map((b, i) =>
                b.type === 'h2' ? <h2 key={i}>{b.text}</h2> : b.type === 'quote' ? <blockquote key={i}>{b.text}</blockquote> : <p key={i}>{b.text}</p>,
              )}
            </div>
            <div className="mt-14 rounded-sm bg-ink p-7 text-white md:p-9">
              <p className="kicker !text-mist">Views expressed are the author’s market commentary and are not investment advice.</p>
              <p className="mt-4 text-[1.35rem] leading-snug tracking-[-0.02em]">Want to act on a view? Ask the desk for a two-way price.</p>
              <RfqButton className="mt-6" />
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section-y-sm rule-t bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-labelledby="more-title" data-header-theme="light">
          <div className="container-x">
            <h2 id="more-title" className="text-h3">Keep reading</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-2">{related.map((r) => <ArticleCard key={r.id} a={r} />)}</div>
          </div>
        </section>
      )}

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.title,
        description: a.excerpt,
        datePublished: a.publishedAt?.toISOString(),
        dateModified: a.updatedAt.toISOString(),
        author: { '@type': 'Person', name: a.authorName, jobTitle: a.authorRole ?? undefined },
        publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/icon-512.png` } },
        image: a.coverImage ? `${SITE.url}${mediaUrl(a.coverImage)}` : undefined,
        mainEntityOfPage: url,
        articleSection: a.category,
      }} />
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Insights', path: '/insights' }, { name: a.title, path: `/insights/${a.slug}` }])} />
    </article>
  );
}
