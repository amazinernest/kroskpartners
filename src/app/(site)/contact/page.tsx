import type { Metadata } from 'next';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { ContactForm } from '@/components/forms/ContactForm';
import { RfqButton } from '@/components/site/RfqProvider';
import { SITE } from '@/lib/content/site';

export const metadata: Metadata = {
  title: 'Contact & onboarding',
  description: `Contact the Krosk Partners dealing desk at ${SITE.address.line1}, Lekki Phase 1, Lagos. Call ${SITE.phone}, email ${SITE.email}, or send an enquiry or onboarding request.`,
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const rows = [
    { icon: Phone, k: 'Dealing desk', v: SITE.phone, href: SITE.phoneHref, mono: true },
    { icon: Mail, k: 'Email', v: SITE.email, href: SITE.emailHref },
    { icon: MapPin, k: 'Dealing floor', v: `${SITE.address.line1}, ${SITE.address.line2}, ${SITE.address.city}`, href: SITE.address.mapsHref },
    { icon: Clock, k: 'Desk hours', v: `${SITE.hours}, in line with FMDQ secondary market hours` },
  ];
  return (
    <>
      <PageHero
        tag="Contact"
        crumbs={[{ name: 'Contact', path: '/contact' }]}
        title={<>Speak to the <span className="serif-accent text-emerald">dealing desk.</span></>}
        intro={<p>For an executable price, call the desk or send a request for quote. For onboarding, partnerships and general questions, use the form.</p>}
      />
      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" data-header-theme="light">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="grid content-start gap-8">
            <ul className="border-t border-rule">
              {rows.map((r) => (
                <li key={r.k} className="border-b border-rule">
                  {r.href ? (
                    <a href={r.href} {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-start gap-5 py-6">
                      <r.icon size={19} className="mt-1 shrink-0 text-emerald" aria-hidden="true" />
                      <span className="flex-1"><span className="kicker block">{r.k}</span><span className={`mt-1 block text-[1.15rem] tracking-[-0.02em] ${r.mono ? 'num' : ''}`}>{r.v}</span></span>
                      <ArrowUpRight size={18} className="mt-1 opacity-40 transition-all group-hover:rotate-45 group-hover:opacity-100" aria-hidden="true" />
                    </a>
                  ) : (
                    <div className="flex items-start gap-5 py-6">
                      <r.icon size={19} className="mt-1 shrink-0 text-emerald" aria-hidden="true" />
                      <span><span className="kicker block">{r.k}</span><span className="mt-1 block text-[1.15rem] tracking-[-0.02em]">{r.v}</span></span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="rounded-sm bg-ink p-7 text-white md:p-9">
              <span className="tag tag-dark tag-dot">Request for quote</span>
              <p className="mt-5 text-[1.35rem] leading-snug tracking-[-0.02em]">Have a size and an instrument? Skip the form and send it straight to the brokers.</p>
              <RfqButton className="mt-6" />
            </div>
            <div id="onboarding" className="rounded-sm p-7 ring-1 ring-rule md:p-9">
              <h2 className="text-h3">Becoming a counterparty</h2>
              <p className="mt-3 text-slate">Licensed dealing banks, PFAs and qualified institutions can set up a bilateral brokerage relationship. You’ll need:</p>
              <ul className="mt-5 grid gap-2 text-[0.95rem]">
                {['FMDQ IDB bilateral brokerage agreement', 'Authorised dealer signatory mandate', 'CSCS DvP account details'].map((d) => (
                  <li key={d} className="flex gap-3"><span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" aria-hidden="true" />{d}</li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-slate">Choose “Counterparty onboarding & compliance” in the form and our compliance team will be in touch.</p>
            </div>
          </div>
          <ContactForm defaultTopic={topic} />
        </div>
      </section>
    </>
  );
}
