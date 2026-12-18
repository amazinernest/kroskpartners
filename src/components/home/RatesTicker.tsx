import Link from 'next/link';
import type { MarketQuote } from '@/lib/db/schema';
import { formatDate } from '@/lib/format';

function Item({ q }: { q: MarketQuote }) {
  const dir = q.changeBps > 0 ? 'up' : q.changeBps < 0 ? 'down' : 'flat';
  return (
    <li className="flex shrink-0 items-baseline gap-3 px-6">
      <span className="text-[0.8125rem] font-medium tracking-[-0.01em] text-ink">{q.code}</span>
      <span className="num text-[0.9rem]">{q.yieldPct}%</span>
      <span className={`num text-[0.75rem] ${dir === 'up' ? 'text-up' : dir === 'down' ? 'text-down' : 'text-slate'}`}>
        <span aria-hidden="true">{dir === 'up' ? '▲' : dir === 'down' ? '▼' : '—'}</span>
        <span className="sr-only">{dir === 'up' ? 'up' : dir === 'down' ? 'down' : 'unchanged'}</span> {Math.abs(q.changeBps)}bp
      </span>
      <span className="ml-3 h-3 w-px bg-rule" aria-hidden="true" />
    </li>
  );
}

export function RatesTicker({ rows, asOf }: { rows: MarketQuote[]; asOf: Date | null }) {
  if (!rows.length) return null;
  return (
    <section id="levels" aria-label="Indicative market levels" className="relative border-b border-rule bg-card">
      <div className="flex items-stretch">
        <div className="z-10 hidden shrink-0 flex-col justify-center border-r border-rule bg-card px-[var(--gutter)] py-3 md:flex">
          <span className="kicker !text-[0.6875rem]">Indicative levels</span>
          <span className="text-[0.75rem] text-slate">{asOf ? `Updated ${formatDate(asOf, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Desk indications'}</span>
        </div>
        <div className="group relative flex-1 overflow-hidden py-4 mask-fade-x">
          <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused]" style={{ ['--marquee-duration' as string]: `${rows.length * 6}s` }}>
            {rows.map((q) => <Item key={q.id} q={q} />)}
            {rows.map((q) => <Item key={`d-${q.id}`} q={q} />)}
          </ul>
        </div>
        <Link href="/faq#are-the-rates-on-this-website-live" className="z-10 hidden shrink-0 items-center border-l border-rule px-5 text-[0.75rem] text-slate hover:text-ink lg:flex">
          Not an offer to deal
        </Link>
      </div>
      <p className="border-t border-rule px-[var(--gutter)] py-2 text-[0.75rem] text-slate md:hidden">
        Indicative levels{asOf ? `, updated ${formatDate(asOf, { day: 'numeric', month: 'short' })}` : ''}. Not an offer to deal.
      </p>
    </section>
  );
}
