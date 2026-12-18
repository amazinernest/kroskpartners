import Image from 'next/image';
import { YieldSurface } from './YieldSurface';
import { RfqButton } from '../site/RfqProvider';
import { ButtonLink } from '../ui/Button';

const facts = [
  { k: 'FMDQ Associate Member', v: 'Registered Inter-Dealer Broker' },
  { k: 'Four trading desks', v: 'Bonds · Bills · Money market · Eurobonds' },
  { k: 'T+0 to T+2 DvP', v: 'Settled through CSCS' },
  { k: 'No proprietary book', v: 'Neutral by design' },
];

export function Hero() {
  return (
    <section className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink" data-header-theme="dark" aria-labelledby="hero-title">
      {/* Poster of the 3D scene (also the mobile visual); the live canvas fades in over it */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Image src="/images/hero/surface-desktop.webp" alt="" fill priority sizes="(min-width: 768px) 100vw, 1px" className="hidden object-cover object-[70%_40%] md:block" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero/surface-mobile-sm.webp" alt="" width={480} height={667} decoding="async" fetchPriority="low" className="absolute inset-0 h-full w-full object-cover object-[60%_20%] opacity-80 md:hidden" />
        <YieldSurface />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#07111f_0%,rgba(7,17,31,0.82)_32%,rgba(7,17,31,0.1)_70%),linear-gradient(0deg,#07111f_0%,rgba(7,17,31,0)_40%)]" />
        <div className="grain absolute inset-0" />
      </div>

      <div className="container-x flex flex-1 flex-col justify-end pb-10 pt-[calc(var(--header-h)+4rem)] md:pb-14">
        <span className="tag tag-dark tag-dot hero-fade w-fit" style={{ ['--d' as string]: '0.1s' }}>
          Inter-Dealer Broker · Lagos
        </span>
        <h1 id="hero-title" className="mt-7 max-w-[14ch] text-display text-white">
          <span className="hero-line line-mask"><span>Fixed income</span></span>
          <span className="hero-line line-mask"><span>liquidity, brokered</span></span>
          <span className="hero-line line-mask"><span>with <em className="serif-accent pr-[0.06em] text-signal">discretion.</em></span></span>
        </h1>
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[minmax(0,30rem)_1fr] md:items-end">
          <p className="hero-fade text-lead text-[#c9d1dc]" style={{ ['--d' as string]: '0.45s' }}>
            Krosk Partners matches institutional buyers and sellers across Nigerian bonds, Treasury Bills, money market paper and Eurobonds — with two-way prices, and your name kept out of it until the trade is done.
          </p>
          <div className="hero-fade flex flex-wrap gap-3 md:justify-end" style={{ ['--d' as string]: '0.6s' }}>
            <RfqButton magnetic />
            <ButtonLink href="/services" variant="ghost-dark">Explore the desks</ButtonLink>
          </div>
        </div>

        <div className="hero-rule mt-12 h-px bg-white/15 md:mt-16" style={{ ['--d' as string]: '0.5s' }} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 pt-7 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.k} className="hero-fade" style={{ ['--d' as string]: `${0.7 + i * 0.08}s` }}>
              <dt className="text-[0.95rem] font-medium text-white">{f.k}</dt>
              <dd className="mt-1 text-[0.8125rem] text-mist">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

    </section>
  );
}
