import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { DeskIndex } from '@/components/services/DeskIndex';
import { RfqButton } from '@/components/site/RfqProvider';
import { ButtonLink } from '@/components/ui/Button';
import { DESKS } from '@/lib/content/desks';

export const metadata: Metadata = {
  title: 'Trading desks',
  description: 'Four institutional trading desks: FGN and corporate bonds, Treasury Bills and OMO, commercial paper and money market, and Nigerian USD Eurobonds. Lot sizes, settlement and conventions compared.',
  alternates: { canonical: '/services' },
};

const ROWS: { label: string; match: RegExp }[] = [
  { label: 'Minimum lot', match: /minimum lot/i },
  { label: 'Settlement', match: /^settlement$|custody/i },
  { label: 'Convention', match: /coupon convention|day count/i },
  { label: 'Clearing', match: /clearing|custody/i },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        tag="Trading desks"
        crumbs={[{ name: 'Trading desks', path: '/services' }]}
        title={<>Four desks across the <span className="serif-accent text-emerald">whole curve.</span></>}
        intro={<p>From overnight repo to thirty-year FGN paper and dollar Eurobonds. Each desk runs continuous two-way price discovery for institutional counterparties.</p>}
        aside={<div className="flex flex-wrap gap-3 lg:justify-end"><RfqButton /><ButtonLink href="/calculator" variant="light">Yield calculator</ButtonLink></div>}
      />
      <section className="bg-paper pb-[clamp(4rem,8vw,7rem)]" aria-label="Desk list" data-header-theme="light">
        <div className="container-x"><DeskIndex desks={DESKS} /></div>
      </section>

      <section className="section-y-sm bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-labelledby="compare-title" data-header-theme="light">
        <div className="container-x">
          <h2 id="compare-title" className="text-h2" data-split>At a glance.</h2>
          <div className="mt-10 overflow-x-auto rounded-sm border border-rule bg-card" data-reveal>
            <table className="w-full min-w-[46rem] border-collapse text-left text-[0.95rem]">
              <caption className="sr-only">Comparison of desk specifications</caption>
              <thead>
                <tr className="border-b border-rule">
                  <th scope="col" className="w-44 p-5 font-normal text-slate"><span className="kicker">Specification</span></th>
                  {DESKS.map((d) => (
                    <th key={d.slug} scope="col" className="p-5 align-bottom font-medium tracking-[-0.02em]">
                      <span className="num block text-xs font-normal text-emerald">{d.number}</span>
                      {d.shortTitle}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-rule last:border-0">
                    <th scope="row" className="p-5 font-normal text-slate">{r.label}</th>
                    {DESKS.map((d) => (
                      <td key={d.slug} className="p-5 align-top">{d.specs.find((s) => r.match.test(s.label))?.value ?? 'Not applicable'}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="p-5 font-normal text-slate">Counterparties</th>
                  {DESKS.map((d) => <td key={d.slug} className="p-5 align-top text-slate">{d.counterparties.join(', ')}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
