'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

const items = [
  {
    key: 'neutral',
    title: 'No proprietary positions',
    short: 'Neutrality',
    body: 'As a pure inter-dealer broker, Krosk Partners does not take directional positions or trade on its own account. The only thing we optimise is the price you get — which removes the conflict that comes with dealing against a principal.',
  },
  {
    key: 'confidential',
    title: 'Strict information barriers',
    short: 'Confidentiality',
    body: 'Orders and pre-trade indications are handled behind information barriers. Counterparties stay anonymous to each other until the trade is affirmed, so size can be worked without front-running.',
  },
  {
    key: 'audit',
    title: 'Straight-through DvP settlement',
    short: 'Auditability',
    body: 'Affirmed trades are reported through FMDQ OTC conduits and settled delivery-versus-payment through CSCS, leaving a clean record from first indication to final settlement.',
  },
];

function Diagram({ active }: { active: string }) {
  const masked = active !== 'neutral';
  return (
    <svg viewBox="0 0 520 420" className="h-full w-full" role="img" aria-label="Diagram: Krosk Partners sits between Dealer A and Dealer B, holding no inventory itself">
      <defs>
        <radialGradient id="pg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#b4f34b" stopOpacity=".28" />
          <stop offset="1" stopColor="#b4f34b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="200" r="150" fill="url(#pg)" />
      {/* links */}
      <path d="M96 200 H424" stroke="#ffffff" strokeOpacity=".18" strokeDasharray="4 6" />
      <path d="M96 200 H424" stroke="#b4f34b" strokeWidth="2" strokeDasharray="330" strokeDashoffset={active === 'audit' ? 0 : 330} style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)' }} />
      {/* dealers */}
      {[{ x: 96, n: 'A', side: 'BUYER' }, { x: 424, n: 'B', side: 'SELLER' }].map((d) => (
        <g key={d.n}>
          <rect x={d.x - 58} y="160" width="116" height="80" rx="4" fill="#0c1a2e" stroke="#ffffff" strokeOpacity=".2" />
          <text x={d.x} y="193" textAnchor="middle" fill="#a9b3c2" fontSize="11" fontFamily="var(--font-mono)" letterSpacing=".08em">{d.side}</text>
          <text x={d.x} y="220" textAnchor="middle" fill="#fff" fontSize="15" fontFamily="var(--font-mono)" style={{ transition: 'opacity .5s' }}>
            {masked ? '■■■■■■' : `Dealer ${d.n}`}
          </text>
        </g>
      ))}
      {/* broker */}
      <g>
        <circle cx="260" cy="200" r="56" fill="#07111f" stroke="#b4f34b" strokeWidth="1.5" />
        <text x="260" y="196" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="var(--font-mono)">KROSK</text>
        <text x="260" y="214" textAnchor="middle" fill="#a9b3c2" fontSize="10" fontFamily="var(--font-mono)">
          {active === 'neutral' ? 'BOOK: NIL' : active === 'confidential' ? 'NAMES HELD' : 'AFFIRMED'}
        </text>
      </g>
      {/* footer chips */}
      <g fontFamily="var(--font-mono)" fontSize="11">
        {['FMDQ OTC', 'CSCS DvP', 'T+0 / T+2'].map((t, i) => (
          <g key={t} opacity={active === 'audit' ? 1 : 0.35} style={{ transition: 'opacity .6s' }}>
            <rect x={110 + i * 108} y="320" width="96" height="28" rx="3" fill="none" stroke="#ffffff" strokeOpacity=".25" />
            <text x={158 + i * 108} y="338" textAnchor="middle" fill="#dfe6ee">{t}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Principles() {
  const [open, setOpen] = useState('neutral');
  return (
    <section className="on-dark section-y relative overflow-hidden bg-ink" aria-labelledby="principles-title" data-header-theme="dark">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <div>
            <span className="tag tag-dark tag-dot" data-reveal>Governance</span>
            <h2 id="principles-title" className="mt-5 text-h2 text-white" data-split>
              Built to be on <span className="serif-accent text-signal">no one’s side</span> but the trade’s.
            </h2>
          </div>
          <p className="max-w-md text-mist md:justify-self-end" data-reveal>
            Three rules shape how the firm operates under the FMDQ framework for Associate Member inter-dealer brokers.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="relative order-2 aspect-[13/10.5] overflow-hidden rounded-sm border border-white/10 bg-ink-2 lg:order-1" data-reveal>
            <Diagram active={open} />
          </div>
          <div className="order-1 border-t border-white/12 lg:order-2">
            {items.map((it, i) => {
              const isOpen = open === it.key;
              return (
                <div key={it.key} className="border-b border-white/12">
                  <h3>
                    <button
                      type="button"
                      className="flex w-full items-center gap-5 py-6 text-left md:py-7"
                      aria-expanded={isOpen}
                      aria-controls={`p-${it.key}`}
                      id={`p-btn-${it.key}`}
                      onClick={() => setOpen(it.key)}
                    >
                      <span className="num text-sm text-signal">0{i + 1}</span>
                      <span className="flex-1">
                        <span className="block text-xs uppercase tracking-[0.12em] text-mist">{it.short}</span>
                        <span className={`mt-1 block text-[clamp(1.35rem,2.3vw,1.9rem)] leading-tight tracking-[-0.03em] transition-colors ${isOpen ? 'text-white' : 'text-white/60'}`}>{it.title}</span>
                      </span>
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-sm border border-white/15 transition-transform duration-500 ${isOpen ? 'rotate-45 bg-signal text-ink' : 'text-white'}`} aria-hidden="true">
                        <Plus size={18} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`p-${it.key}`}
                    role="region"
                    aria-labelledby={`p-btn-${it.key}`}
                    className="grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)]"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-lg pb-7 pl-10 text-[1.02rem] leading-relaxed text-[#c9d1dc]">{it.body}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
