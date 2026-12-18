import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { Hero } from '@/components/home/Hero';
import { RatesTicker } from '@/components/home/RatesTicker';
import { DeskRail } from '@/components/home/DeskRail';
import { TradeFlow } from '@/components/home/TradeFlow';
import { Principles } from '@/components/home/Principles';
import { CalculatorTeaser } from '@/components/home/CalculatorTeaser';
import { ArticleCard } from '@/components/insights/ArticleCard';
import { ButtonLink } from '@/components/ui/Button';
import { DESKS } from '@/lib/content/desks';
import { SITE } from '@/lib/content/site';
import { getLatestArticles, getQuotes, getTeam } from '@/lib/queries';
import { mediaUrl } from '@/lib/media';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Inter-Dealer Broker for Nigerian Fixed Income` },
  description: SITE.description,
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [{ rows, asOf }, team, articles] = await Promise.all([getQuotes(), getTeam(), getLatestArticles(3)]);
  const ceo = team.find((m) => /chief executive/i.test(m.role)) ?? team[0];

  return (
    <>
      <Hero />
      <RatesTicker rows={rows} asOf={asOf} />

      {/* Positioning statement */}
      <section className="section-y bg-paper" aria-labelledby="intro-title" data-header-theme="light">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
            <div>
              <span className="tag tag-dot tag-light-dot" data-reveal>Who we are</span>
            </div>
            <div>
              <h2 id="intro-title" className="sr-only">Who we are</h2>
              <p className="max-w-[30ch] text-statement" data-scrub-words>
                We sit between the bank treasuries, pension funds and asset managers that make Nigeria’s fixed income market — matching size with size, quietly, at a fair price.
              </p>
              <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-4">
                {[
                  { n: 4, s: '', label: 'Trading desks, from overnight repo to 30-year bonds' },
                  { n: 30, s: 'Y', label: 'Furthest point of the FGN curve we cover' },
                  { n: team.length, s: '', label: 'Brokers, managers and specialists on the team' },
                  { n: 0, s: '', label: 'Proprietary positions. We only ever broker.' },
                ].map((f) => (
                  <div key={f.label} className="bg-paper p-5 md:p-7" data-reveal>
                    <div className="num text-[clamp(2.4rem,4.6vw,3.75rem)] leading-none tracking-[-0.05em]">
                      <span data-counter={f.n} data-suffix={f.s}>{f.n}{f.s}</span>
                    </div>
                    <p className="mt-4 text-[0.875rem] leading-snug text-slate">{f.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-6" data-reveal>
                <ButtonLink href="/about" variant="ink">About the firm</ButtonLink>
                <Link href="/faq" className="link-u inline-block py-2 text-sm font-medium">What does an inter-dealer broker do?</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DeskRail desks={DESKS} />
      <TradeFlow />
      <Principles />
      <CalculatorTeaser />

      {/* Leadership */}
      {ceo && (
        <section className="section-y bg-paper" aria-labelledby="lead-title" data-header-theme="light">
          <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">
            <figure className="relative min-w-0">
              <div className="media-frame aspect-[4/5] bg-[#dde1e8]" data-mask-reveal>
                {ceo.photo && <Image src={mediaUrl(ceo.photo)} alt={`Portrait of ${ceo.name}`} fill sizes="(min-width:1024px) 34vw, 100vw" className="object-cover object-top" />}
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4 text-sm">
                <span className="font-medium">{ceo.name}</span>
                <span className="text-slate">{ceo.role}</span>
              </figcaption>
            </figure>
            <div className="min-w-0">
              <span className="tag tag-dot tag-light-dot" data-reveal>From the desk</span>
              <blockquote className="mt-6">
                <p className="text-statement" data-split>
                  “No matter the stochastic belly-of-the-curve analysis done in this market, the truth is we will remain bid — <span className="serif-accent text-emerald">there is more money than instruments.”</span>
                </p>
                <footer className="mt-6 text-sm text-slate" data-reveal>
                  {ceo.name}, in <Link href="/insights/money-bags" className="link-u inline-block py-2 text-ink">Money Bags</Link>
                </footer>
              </blockquote>
              <p className="mt-10 max-w-lg text-slate" data-reveal>
                Our brokers come from bank treasuries, operations and trading floors. The people you speak to on the phone are the people who work your order.
              </p>
              <div className="mt-8 flex -space-x-3" data-reveal>
                {team.filter((m) => m.id !== ceo.id).slice(0, 7).map((m, i) => (
                  <Link key={m.id} href={`/team#${m.slug}`} className={`relative h-14 w-14 ${i >= 4 ? 'hidden sm:block' : ''} overflow-hidden rounded-full border-2 border-paper bg-[#dde1e8] transition-transform duration-300 hover:z-10 hover:-translate-y-1`} title={`${m.name}, ${m.role}`}>
                    {m.photo && <Image src={mediaUrl(m.photo)} alt={m.name} fill sizes="56px" className="object-cover object-top" />}
                  </Link>
                ))}
                <Link href="/team" className="relative grid h-14 w-14 place-items-center rounded-full border-2 border-paper bg-ink text-white" aria-label="Meet the whole team">
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Insights */}
      {articles.length > 0 && (
        <section className="section-y rule-t bg-paper" aria-labelledby="insights-title" data-header-theme="light">
          <div className="container-x">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="tag tag-dot tag-light-dot" data-reveal>Insights</span>
                <h2 id="insights-title" className="mt-5 max-w-[18ch] text-h2" data-split>Notes from the trading floor.</h2>
              </div>
              <div data-reveal><ButtonLink href="/insights" variant="light">All insights</ButtonLink></div>
            </div>
            <div className="mt-14 grid gap-x-10 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
              <ArticleCard a={articles[0]} size="lg" />
              <div className="grid gap-12">
                {articles.slice(1).map((a) => <ArticleCard key={a.id} a={a} />)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Parent company */}
      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-labelledby="parent-title" data-header-theme="light">
        <div className="container-x">
          <div className="grid gap-8 rounded-sm bg-emerald p-8 text-white md:grid-cols-[1fr_auto] md:items-end md:p-14" data-reveal>
            <div>
              <span className="tag tag-dark">Group</span>
              <h2 id="parent-title" className="mt-5 max-w-[22ch] text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.05] tracking-[-0.04em]">
                Part of {SITE.parent}, and the {SITE.foundation}.
              </h2>
              <p className="mt-5 max-w-xl text-white/80">
                Krosk Partners is the financial services subsidiary of {SITE.parent}, a diversified investment holding company. Through the {SITE.foundation}, the group supports community and socioeconomic development in Nigeria.
              </p>
            </div>
            <ButtonLink href="/about#group" variant="light">More about the group</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
