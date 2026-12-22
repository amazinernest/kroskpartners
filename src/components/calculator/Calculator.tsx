'use client';

import { useId, useMemo, useState } from 'react';
import { priceBond, priceDiscountInstrument, formatMoney } from '@/lib/finance';
import { RfqButton } from '../site/RfqProvider';

type Tab = 'discount' | 'bond';

function NumberField({ label, value, onChange, suffix, prefix, step = 0.01, min = 0, max, hint }: { label: string; value: number; onChange: (n: number) => void; suffix?: string; prefix?: string; step?: number; min?: number; max?: number; hint?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={`field num ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-12' : ''}`}
          value={Number.isFinite(value) ? value : ''}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          aria-describedby={hint ? `${id}-h` : undefined}
        />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate">{suffix}</span>}
      </div>
      {hint && <p id={`${id}-h`} className="mt-1.5 text-[0.8125rem] text-slate">{hint}</p>}
    </div>
  );
}

function Segmented<T extends string | number>({ label, options, value, onChange }: { label: string; options: { v: T; l: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="grid gap-1 rounded-sm bg-paper p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
        {options.map((o) => (
          <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={`rounded-[3px] px-2 py-2.5 text-sm transition-colors ${value === o.v ? 'bg-ink text-white' : 'hover:bg-card'}`}>
            {o.l}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Result({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return big ? (
    <div>
      <div className="kicker !text-mist">{label}</div>
      <div className="num mt-2 text-[clamp(2.6rem,6vw,4.25rem)] leading-none tracking-[-0.05em] text-signal">{value}</div>
    </div>
  ) : (
    <div className="flex items-baseline justify-between gap-4 border-t border-white/10 py-3.5 text-[0.95rem]">
      <dt className="text-mist">{label}</dt>
      <dd className="num text-right">{value}</dd>
    </div>
  );
}

export function Calculator() {
  const [tab, setTab] = useState<Tab>('discount');
  // discount instruments
  const [instrument, setInstrument] = useState<'NTB' | 'CP'>('NTB');
  const [face, setFace] = useState(100_000_000);
  const [rate, setRate] = useState(18.5);
  const [days, setDays] = useState(182);
  // bonds
  const [ccy, setCcy] = useState<'NGN' | 'USD'>('NGN');
  const [bFace, setBFace] = useState(100_000_000);
  const [coupon, setCoupon] = useState(15);
  const [ytm, setYtm] = useState(19.5);
  const [years, setYears] = useState(10);

  const d = useMemo(() => priceDiscountInstrument(face, rate, days), [face, rate, days]);
  const b = useMemo(() => priceBond(bFace, coupon, ytm, years), [bFace, coupon, ytm, years]);
  const validD = face > 0 && rate > 0 && rate < 100 && days > 0 && days <= 366 && d.consideration > 0;
  const validB = bFace > 0 && coupon >= 0 && ytm > 0 && years > 0 && years <= 40;

  return (
    <div className="rounded-sm border border-rule bg-card shadow-card">
      <div role="tablist" aria-label="Instrument type" className="flex border-b border-rule">
        {([['discount', 'Bills & commercial paper'], ['bond', 'Coupon bonds']] as const).map(([k, l]) => (
          <button key={k} role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls={`panel-${k}`} onClick={() => setTab(k)}
            className={`relative flex-1 px-5 py-5 text-left text-[0.95rem] transition-colors md:px-8 ${tab === k ? 'text-ink' : 'text-slate hover:text-ink'}`}>
            {l}
            <span className={`absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-ink transition-transform duration-500 ${tab === k ? 'scale-x-100' : 'scale-x-0'}`} />
          </button>
        ))}
      </div>

      {tab === 'discount' ? (
        <div id="panel-discount" role="tabpanel" aria-labelledby="tab-discount" className="grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-6 p-6 md:p-10">
            <Segmented label="Instrument" value={instrument} onChange={(v) => { setInstrument(v); if (v === 'CP' && days === 364) setDays(270); }} options={[{ v: 'NTB', l: 'Treasury Bill' }, { v: 'CP', l: 'Commercial paper' }]} />
            <NumberField label="Face value" prefix="₦" value={face} onChange={setFace} step={1_000_000} hint={instrument === 'NTB' ? 'Desk minimum lot: ₦100,000,000 nominal' : 'Desk minimum lot: ₦50,000,000 face value'} />
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="disc-rate" className="field-label">Quoted discount rate</label>
                <span className="num text-lg">{Number.isFinite(rate) ? rate.toFixed(2) : '0.00'}%</span>
              </div>
              <input id="disc-rate" type="range" min={1} max={40} step={0.05} value={Number.isFinite(rate) ? rate : 0} onChange={(e) => setRate(Number(e.target.value))} className="range w-full" />
            </div>
            <Segmented label="Days to maturity" value={[91, 182, 270, 364].includes(days) ? days : 0} onChange={(v) => v && setDays(v)}
              options={(instrument === 'NTB' ? [91, 182, 364] : [90, 180, 270]).map((v) => ({ v, l: `${v}d` }))} />
            <NumberField label="Or enter days to maturity" value={days} onChange={setDays} step={1} min={1} max={366} hint="Use the remaining days for a bill bought in the secondary market." />
          </div>
          <div className="flex flex-col gap-6 bg-ink p-6 text-white md:p-10 lg:rounded-br-sm" aria-live="polite">
            {validD ? (
              <>
                <Result big label="True yield (Actual/365)" value={`${d.trueYieldPct.toFixed(2)}%`} />
                <dl>
                  <Result label="Consideration (you pay)" value={formatMoney(d.consideration, 'NGN', 2)} />
                  <Result label="Discount earned" value={formatMoney(d.discount, 'NGN', 2)} />
                  <Result label="Price per 100" value={d.pricePer100.toFixed(4)} />
                  <Result label="Effective annual yield" value={`${d.effectiveAnnualPct.toFixed(2)}%`} />
                  <Result label="Paid at maturity" value={formatMoney(face, 'NGN', 0)} />
                </dl>
              </>
            ) : (
              <p className="text-mist">Enter a positive face value, a rate below 100% and between 1 and 366 days.</p>
            )}
            <RfqButton desk={instrument === 'NTB' ? 'Treasury Bills' : 'Money Market & Commercial Papers'} label="Get a firm price" className="mt-auto w-full" />
          </div>
        </div>
      ) : (
        <div id="panel-bond" role="tabpanel" aria-labelledby="tab-bond" className="grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-6 p-6 md:p-10">
            <Segmented label="Bond" value={ccy} onChange={(v) => { setCcy(v); setBFace(v === 'USD' ? 200_000 : 100_000_000); if (v === 'USD') { setCoupon(8.375); setYtm(9.5); } else { setCoupon(15); setYtm(19.5); } }} options={[{ v: 'NGN', l: 'FGN bond (₦)' }, { v: 'USD', l: 'Eurobond ($)' }]} />
            <NumberField label="Face value" prefix={ccy === 'NGN' ? '₦' : '$'} value={bFace} onChange={setBFace} step={ccy === 'NGN' ? 1_000_000 : 50_000} hint={ccy === 'NGN' ? 'Desk minimum lot: ₦50,000,000' : 'Desk minimum lot: $200,000'} />
            <div className="grid gap-6 sm:grid-cols-2">
              <NumberField label="Annual coupon" suffix="%" value={coupon} onChange={setCoupon} />
              <NumberField label="Years to maturity" suffix="yrs" value={years} onChange={setYears} step={0.5} min={0.5} max={40} />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="ytm" className="field-label">Yield to maturity</label>
                <span className="num text-lg">{Number.isFinite(ytm) ? ytm.toFixed(2) : '0.00'}%</span>
              </div>
              <input id="ytm" type="range" min={1} max={35} step={0.05} value={Number.isFinite(ytm) ? ytm : 0} onChange={(e) => setYtm(Number(e.target.value))} className="range w-full" />
            </div>
          </div>
          <div className="flex flex-col gap-6 bg-ink p-6 text-white md:p-10" aria-live="polite">
            {validB ? (
              <>
                <Result big label="Clean price per 100" value={b.pricePer100.toFixed(4)} />
                <dl>
                  <Result label="Consideration" value={formatMoney(b.consideration, ccy, 2)} />
                  <Result label="Annual coupon income" value={formatMoney(b.annualCoupon, ccy, 2)} />
                  <Result label="Trades at" value={b.premiumDiscount === 'par' ? 'Par' : `A ${b.premiumDiscount}`} />
                  <Result label="Modified duration" value={`${b.modifiedDuration.toFixed(2)} yrs`} />
                  <Result label="Value of 1bp (DV01)" value={formatMoney(b.dv01, ccy, 2)} />
                </dl>
              </>
            ) : (
              <p className="text-mist">Enter a positive face value, yield and between 0.5 and 40 years to maturity.</p>
            )}
            <RfqButton desk={ccy === 'NGN' ? 'Government & Corporate Bonds' : 'Nigerian Eurobonds (USD)'} label="Get a firm price" className="mt-auto w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
