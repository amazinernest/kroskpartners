import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { RfqButton } from '@/components/site/RfqProvider';
import { ButtonLink } from '@/components/ui/Button';
import { ArticleCard } from '@/components/insights/ArticleCard';
import { DESKS, getDesk } from '@/lib/content/desks';
import { getArticlesByTags } from '@/lib/queries';
import { SITE } from '@/lib/content/site';

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => DESKS.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = getDesk((await params).slug);
  if (!d) return {};
  return {
    title: `${d.title} desk`,
    description: d.summary,
    alternates: { canonical: `/services/${d.slug}` },
    openGraph: { images: [{ url: d.art, width: 1800, height: 1350, alt: d.artAlt }] },
  };
}

export default async function DeskPage({ params }: { params: Promise<{ slug: string }> }) {
  const desk = getDesk((await params).slug);
  if (!desk) notFound();
  const idx = DESKS.indexOf(desk);
  const next = DESKS[(idx + 1) % DESKS.length];
  const related = await getArticlesByTags(desk.insightTags, 2);

  return (
    <>
      <PageHero
        dark
        tag={`Desk ${desk.number} / 04`}
        crumbs={[{ name: 'Trading desks', path: '/services' }, { name: desk.shortTitle, path: `/services/${desk.slug}` }]}
        title={desk.title}
        intro={<p>{desk.summary}</p>}
      >
        <div className="mt-12 flex flex-wrap gap-3">
          <RfqButton desk={desk.rfqDesk} label="Request a quote on this desk" magnetic />
          <ButtonLink href={SITE.phoneHref} variant="ghost-dark">{`Call ${SITE.phone}`}</ButtonLink>
        </div>
      </PageHero>

      <section className="on-dark bg-ink pb-16 md:pb-24" aria-hidden="true" data-header-theme="dark">
        <div className="container-x">
          <div className="media-frame relative aspect-[4/3] bg-ink-2 md:aspect-[21/9]" data-mask-reveal>
            <Image src={desk.art} alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="section-y bg-paper" aria-labelledby="ov-title" data-header-theme="light">
        <div className="container-x grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <span className="tag tag-dot tag-light-dot" data-reveal>Overview</span>
            <h2 id="ov-title" className="mt-5 text-h2" data-split>{desk.tagline}</h2>
            <div className="mt-8 grid gap-5 text-[1.075rem] leading-relaxed text-slate">
              {desk.overview.map((p) => <p key={p.slice(0, 20)} data-reveal>{p}</p>)}
            </div>
            <p className="mt-14 kicker">Instruments covered</p>
            <ul className="mt-5 grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2">
              {desk.instruments.map((i, n) => (
                <li key={i} className="flex gap-4 bg-card p-5" data-reveal>
                  <span className="num text-xs text-emerald">{String(n + 1).padStart(2, '0')}</span>
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:h-fit" aria-labelledby="spec-title">
            <div className="rounded-sm bg-ink p-7 text-white md:p-9" data-reveal>
              <h2 id="spec-title" className="kicker !text-mist">Desk specification</h2>
              <dl className="mt-6">
                {desk.specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[1fr_1.2fr] gap-4 border-t border-white/10 py-4 text-[0.95rem]">
                    <dt className="text-mist">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 border-t border-white/10 pt-6">
                <div className="kicker !text-mist">Typical counterparties</div>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {desk.counterparties.map((c) => <li key={c} className="tag tag-dark">{c}</li>)}
                </ul>
              </div>
              <RfqButton desk={desk.rfqDesk} className="mt-8 w-full" />
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-y-sm rule-t bg-paper" aria-labelledby="rel-title" data-header-theme="light">
          <div className="container-x">
            <h2 id="rel-title" className="text-h3">Related insights</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {related.map((a) => <ArticleCard key={a.id} a={a} />)}
            </div>
          </div>
        </section>
      )}

      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)] pt-10" aria-label="Next desk" data-header-theme="light">
        <div className="container-x">
          <Link href={`/services/${next.slug}`} className="group relative flex items-center justify-between gap-6 overflow-hidden rounded-sm bg-ink p-8 text-white md:p-14" data-cursor="Next">
            <Image src={next.art} alt="" fill sizes="100vw" className="object-cover opacity-35 transition-all duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105 group-hover:opacity-55" />
            <span className="relative">
              <span className="kicker !text-mist">Next desk · {next.number}</span>
              <span className="mt-3 block text-[clamp(2rem,5vw,4.2rem)] leading-none tracking-[-0.045em]">{next.title}</span>
            </span>
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-sm bg-signal text-ink transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight /></span>
          </Link>
        </div>
      </section>
    </>
  );
}
