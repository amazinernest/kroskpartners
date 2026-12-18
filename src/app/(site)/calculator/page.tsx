import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { Calculator } from '@/components/calculator/Calculator';

export const metadata: Metadata = {
  title: 'Yield & settlement calculator',
  description: 'Estimate consideration, true yield, price, duration and DV01 for Nigerian Treasury Bills, commercial paper, FGN bonds and Eurobonds using market conventions.',
  alternates: { canonical: '/calculator' },
};

export default function CalculatorPage() {
  return (
    <>
      <PageHero
        tag="Yield calculator"
        crumbs={[{ name: 'Calculator', path: '/calculator' }]}
        title={<>Run the numbers <span className="serif-accent text-emerald">before you call.</span></>}
        intro={<p>Consideration, true yield, price, duration and DV01 for bills, commercial paper and coupon bonds — calculated with the conventions used in the Nigerian market.</p>}
      />
      <section className="bg-paper pb-[clamp(4rem,8vw,7rem)]" aria-label="Calculator" data-header-theme="light">
        <div className="container-x"><Calculator /></div>
      </section>

      <section className="section-y-sm rule-t bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-labelledby="method-title" data-header-theme="light">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="min-w-0">
            <span className="tag tag-dot tag-light-dot" data-reveal>Method</span>
            <h2 id="method-title" className="mt-5 text-h2" data-split>How the figures are worked out.</h2>
            <p className="mt-6 max-w-md text-slate" data-reveal>A simulation to sanity-check a level, not a settlement statement. Final amounts are confirmed by the desk on affirmation.</p>
          </div>
          <div className="grid min-w-0 gap-6">
            <article className="min-w-0 rounded-sm border border-rule bg-card p-6 md:p-9" data-reveal>
              <h3 className="text-h3">Treasury Bills &amp; commercial paper</h3>
              <p className="mt-3 text-slate">Quoted on a discount rate (<i>d</i>) using an Actual/365 day count. The true yield is the return on the cash you actually pay.</p>
              <pre className="num mt-6 overflow-x-auto rounded-sm bg-ink p-5 text-[0.875rem] leading-7 text-[#dfe6ee]">{`Discount      = Face × d × days / 365
Consideration = Face − Discount
True yield    = (Discount / Consideration) × 365 / days`}</pre>
            </article>
            <article className="min-w-0 rounded-sm border border-rule bg-card p-6 md:p-9" data-reveal>
              <h3 className="text-h3">FGN bonds & Eurobonds</h3>
              <p className="mt-3 text-slate">Semi-annual coupons, discounted at the yield to maturity. Valued on a coupon date, so the clean price equals the full price (no accrued interest).</p>
              <pre className="num mt-6 overflow-x-auto rounded-sm bg-ink p-5 text-[0.875rem] leading-7 text-[#dfe6ee]">{`Price  = Σ (C/2) / (1 + y/2)^k  +  100 / (1 + y/2)^n
ModDur = MacaulayDuration / (1 + y/2)
DV01   = Consideration × ModDur × 0.0001`}</pre>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
