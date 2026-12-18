'use client';

import { useId, useMemo, useState } from 'react';
import { priceDiscountInstrument, formatMoney } from '@/lib/finance';
import { ButtonLink } from '../ui/Button';

const TENORS = [91, 182, 364];

export function CalculatorTeaser() {
  const [rate, setRate] = useState(18.5);
  const [days, setDays] = useState(364);
  const [face, setFace] = useState(100_000_000);
  const r = useMemo(() => priceDiscountInstrument(face, rate, days), [face, rate, days]);
  const id = useId();

  return (
    <section className="section-y bg-paper-2/60" aria-labelledby="calc-teaser" data-header-theme="light">
      <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
        <div>
          <span className="tag tag-dot tag-light-dot" data-reveal>Yield calculator</span>
          <h2 id="calc-teaser" className="mt-5 text-h2" data-split>Check a level before you call.</h2>
          <p className="mt-6 max-w-md text-slate" data-reveal>
            Treasury Bills are quoted on discount; what you earn is the true yield. Move the inputs to see the consideration you would pay and the return it implies — using Actual/365, the Nigerian market convention.
          </p>
          <div className="mt-8" data-reveal>
            <ButtonLink href="/calculator" variant="ink">Open the full calculator</ButtonLink>
          </div>
        </div>

        <div className="rounded-sm border border-rule bg-card p-6 shadow-card md:p-10" data-reveal>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="grid gap-6">
              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`${id}-rate`} className="field-label !mb-0">Discount rate</label>
                  <output htmlFor={`${id}-rate`} className="num text-lg">{rate.toFixed(2)}%</output>
                </div>
                <input id={`${id}-rate`} type="range" min={5} max={35} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="range mt-3 w-full" />
              </div>
              <fieldset>
                <legend className="field-label">Tenor</legend>
                <div className="grid grid-cols-3 gap-1 rounded-sm bg-paper p-1">
                  {TENORS.map((t) => (
                    <button key={t} type="button" onClick={() => setDays(t)} aria-pressed={days === t} className={`rounded-[3px] py-2.5 text-sm transition-colors ${days === t ? 'bg-ink text-white' : 'hover:bg-card'}`}>
                      {t}-day
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="field-label">Face value</legend>
                <div className="grid grid-cols-3 gap-1 rounded-sm bg-paper p-1">
                  {[100_000_000, 500_000_000, 1_000_000_000].map((f) => (
                    <button key={f} type="button" onClick={() => setFace(f)} aria-pressed={face === f} className={`rounded-[3px] py-2.5 text-sm transition-colors ${face === f ? 'bg-ink text-white' : 'hover:bg-card'}`}>
                      ₦{f >= 1e9 ? `${f / 1e9}bn` : `${f / 1e6}m`}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="flex flex-col justify-between gap-6 rounded-sm bg-ink p-6 text-white" aria-live="polite">
              <div>
                <div className="kicker !text-mist">True yield</div>
                <div className="num mt-2 text-[clamp(2.4rem,5vw,3.4rem)] leading-none tracking-[-0.04em] text-signal">{r.trueYieldPct.toFixed(2)}%</div>
              </div>
              <dl className="grid gap-3 text-sm">
                <div className="flex justify-between gap-4 border-t border-white/10 pt-3"><dt className="text-mist">You pay</dt><dd className="num">{formatMoney(r.consideration)}</dd></div>
                <div className="flex justify-between gap-4 border-t border-white/10 pt-3"><dt className="text-mist">Discount earned</dt><dd className="num">{formatMoney(r.discount)}</dd></div>
                <div className="flex justify-between gap-4 border-t border-white/10 pt-3"><dt className="text-mist">Price per 100</dt><dd className="num">{r.pricePer100.toFixed(4)}</dd></div>
              </dl>
            </div>
          </div>
          <p className="mt-5 text-[0.75rem] text-slate">Simulation only. Final amounts are confirmed on affirmation.</p>
        </div>
      </div>
    </section>
  );
}
