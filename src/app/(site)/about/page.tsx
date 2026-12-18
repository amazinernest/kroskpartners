import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { ButtonLink } from '@/components/ui/Button';
import { SITE } from '@/lib/content/site';
import { getTeam } from '@/lib/queries';
import { mediaUrl } from '@/lib/media';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'About the firm',
  description: 'Krosk Partners Limited is an FMDQ Associate Member Inter-Dealer Broker in Lagos, connecting bank treasuries, pension funds, asset managers and insurers across Nigerian fixed income. A subsidiary of Drosk Company Limited.',
  alternates: { canonical: '/about' },
};

const participants = ['Commercial bank treasuries', 'Merchant banks', 'Discount houses', 'Pension Fund Administrators', 'Asset managers', 'Insurance treasuries'];

export default async function AboutPage() {
  const team = await getTeam();
  const execs = team.filter((m) => m.group === 'Executive');

  return (
    <>
      <PageHero
        tag="About the firm"
        crumbs={[{ name: 'About', path: '/about' }]}
        title={<>Market-neutral <span className="serif-accent text-emerald">by mandate.</span></>}
        intro={<p>{SITE.name} is an Associate Member Inter-Dealer Broker under the rules of FMDQ Securities Exchange. We provide two-way price discovery and confidential execution in Nigerian fixed income — and we never trade for ourselves.</p>}
      />

      <section aria-hidden="true" className="bg-paper">
        <div className="container-x">
          <div className="media-frame relative aspect-[16/9] bg-ink md:aspect-[21/9]" data-mask-reveal>
            <div className="absolute inset-[-8%]" data-parallax="0.18">
              <Image src="/images/hero/surface-desktop.webp" alt="" fill sizes="100vw" className="object-cover object-[60%_45%]" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 flex flex-wrap justify-between gap-4 p-5 text-[0.75rem] uppercase tracking-[0.12em] text-mist md:p-8">
              <span>Lekki Phase 1, Lagos</span>
              <span>{SITE.hours}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y bg-paper" aria-labelledby="what-title" data-header-theme="light">
        <div className="container-x grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-16">
          <span className="tag tag-dot tag-light-dot h-fit" data-reveal>What we do</span>
          <div>
            <h2 id="what-title" className="max-w-[22ch] text-h2" data-split>At the centre of Nigeria’s wholesale secondary market.</h2>
            <div className="mt-10 grid gap-8 text-[1.075rem] leading-relaxed text-slate md:grid-cols-2">
              <p data-reveal>
                We bridge commercial bank treasuries and discount houses with institutional fund managers — Pension Fund Administrators and insurance treasuries among them — across bonds, Treasury Bills, money market instruments and Eurobonds.
              </p>
              <p data-reveal>
                By keeping pre-trade anonymity and running a continuous two-way quote flow, our registered brokers let participants execute large block trades without leaking information or moving prices against themselves.
              </p>
            </div>

            {/* Where an IDB sits */}
            <figure className="mt-16 rounded-sm border border-rule bg-card p-6 md:p-10" data-reveal>
              <figcaption className="kicker">Where an inter-dealer broker sits</figcaption>
              <div className="mt-8 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
                <ul className="grid gap-2">
                  {participants.slice(0, 3).map((p) => <li key={p} className="rounded-sm border border-rule bg-paper px-4 py-3 text-sm">{p}</li>)}
                </ul>
                <div className="flex flex-col items-center gap-3 py-4">
                  <div className="hidden h-px w-24 bg-ink/30 md:block" aria-hidden="true" />
                  <div className="grid h-36 w-36 place-items-center rounded-full bg-ink text-center text-white">
                    <div>
                      <div className="num text-xs text-signal">IDB</div>
                      <div className="mt-1 text-sm">Krosk Partners</div>
                      <div className="mt-1 text-[0.6875rem] text-mist">no own book</div>
                    </div>
                  </div>
                  <div className="hidden h-px w-24 bg-ink/30 md:block" aria-hidden="true" />
                </div>
                <ul className="grid gap-2">
                  {participants.slice(3).map((p) => <li key={p} className="rounded-sm border border-rule bg-paper px-4 py-3 text-sm md:text-right">{p}</li>)}
                </ul>
              </div>
              <p className="mt-8 max-w-2xl text-sm text-slate">Orders arrive from either side. We match them and pass the affirmed trade to settlement — counterparties are disclosed to each other only at affirmation.</p>
            </figure>
          </div>
        </div>
      </section>

      <section className="on-dark section-y bg-ink" aria-labelledby="mv-title" data-header-theme="dark">
        <div className="container-x">
          <h2 id="mv-title" className="sr-only">Mission and vision</h2>
          <div className="grid gap-px overflow-hidden rounded-sm bg-white/10 md:grid-cols-2">
            {[
              { k: 'Our mission', t: 'To deliver the best in financial brokerage services as an Associate Member Inter-Dealer Broker, while adding value to our customers, colleagues and the communities we serve.' },
              { k: 'Our vision', t: 'To be a recognised institutional leader and trusted gateway in Africa’s global financial market.' },
            ].map((b) => (
              <div key={b.k} className="bg-ink p-8 md:p-14">
                <span className="tag tag-dark tag-dot" data-reveal>{b.k}</span>
                <p className="mt-8 font-serif text-[clamp(1.7rem,3vw,2.6rem)] italic leading-[1.15] text-white" data-split>{b.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="governance" className="section-y bg-paper" aria-labelledby="gov-title" data-header-theme="light">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div>
              <span className="tag tag-dot tag-light-dot" data-reveal>Governance & ethics</span>
              <h2 id="gov-title" className="mt-5 text-h2" data-split>Rules we work by.</h2>
            </div>
            <p className="max-w-md text-slate md:justify-self-end" data-reveal>We operate in line with the rules and guidelines that FMDQ Securities Exchange sets for Associate Member Inter-Dealer Brokers.</p>
          </div>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-3">
            {[
              { t: 'No proprietary position-taking', d: 'We do not take directional bets or trade on the firm’s own account. Our only priority is the best available execution for our counterparties.' },
              { t: 'Information barriers', d: 'Order flow and pre-trade indications are kept behind strict information barriers. Identities stay anonymous until a trade is affirmed.' },
              { t: 'DvP settlement & reporting', d: 'Affirmed trades are reported through FMDQ OTC and settled delivery-versus-payment through the Central Securities Clearing System.' },
            ].map((g, i) => (
              <li key={g.t} className="flex flex-col bg-card p-7 md:p-9" data-reveal>
                <span className="num text-sm text-emerald">0{i + 1}</span>
                <h3 className="mt-10 text-[1.5rem] leading-tight tracking-[-0.03em]">{g.t}</h3>
                <p className="mt-3 text-slate">{g.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="group" className="bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-labelledby="group-title" data-header-theme="light">
        <div className="container-x"><div className="grid gap-10 rounded-sm bg-emerald p-8 text-white md:p-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="tag tag-dark" data-reveal>The group</span>
            <h2 id="group-title" className="mt-5 text-h2" data-split>A subsidiary of {SITE.parent}.</h2>
          </div>
          <div className="grid gap-6 text-white/85" data-reveal>
            <p>Krosk Partners is the financial services subsidiary of {SITE.parent} (DCL), an investment holding company with interests across diversified African sectors.</p>
            <p>DCL places weight on social impact through the {SITE.foundation}, reflecting the leadership’s commitment to community empowerment and sustainable socioeconomic progress in Nigeria.</p>
          </div>
        </div></div>
      </section>

      {execs.length > 0 && (
        <section className="section-y rule-t bg-paper" aria-labelledby="lead-title" data-header-theme="light">
          <div className="container-x">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="tag tag-dot tag-light-dot" data-reveal>Leadership</span>
                <h2 id="lead-title" className="mt-5 text-h2" data-split>The people accountable.</h2>
              </div>
              <div data-reveal><ButtonLink href="/team" variant="light">Meet the full team</ButtonLink></div>
            </div>
            <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {execs.map((m) => (
                <li key={m.id} data-reveal>
                  <Link href={`/team#${m.slug}`} className="group block">
                    <div className="media-frame aspect-[4/5] bg-[#dde1e8]">
                      {m.photo && <Image src={mediaUrl(m.photo)} alt={`Portrait of ${m.name}`} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className="object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />}
                    </div>
                    <h3 className="mt-5 text-[1.35rem] tracking-[-0.03em]">{m.name}</h3>
                    <p className="text-sm text-slate">{m.role}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
