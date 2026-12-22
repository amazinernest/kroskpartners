import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { SITE } from '@/lib/content/site';
import { DESKS } from '@/lib/content/desks';
import { RfqButton } from './RfqProvider';
import { ButtonLink } from '../ui/Button';

const firm = [
  { label: 'About the firm', href: '/about' },
  { label: 'Our team', href: '/team' },
  { label: 'Insights', href: '/insights' },
  { label: 'Yield calculator', href: '/calculator' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact & onboarding', href: '/contact' },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark relative overflow-hidden bg-ink" data-header-theme="dark">
      <div className="container-x">
        {/* Closing call to action */}
        <div className="grid gap-10 border-b border-rule-dark py-20 md:grid-cols-[1.4fr_1fr] md:items-end md:py-28">
          <div>
            <span className="tag tag-dark tag-dot" data-reveal>Desk open {SITE.hours.replace('Monday to Friday, ', 'Mon to Fri, ')}</span>
            <h2 className="mt-6 text-h1 text-white" data-split>
              Have size to move? <span className="serif-accent text-signal">Talk to the desk.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end" data-reveal>
            <RfqButton magnetic />
            <ButtonLink href={SITE.phoneHref} variant="ghost-dark">{`Call ${SITE.phone}`}</ButtonLink>
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-6 text-sm leading-relaxed text-mist">
              FMDQ Associate Member Inter-Dealer Broker for Nigerian fixed income. A subsidiary of {SITE.parent}.
            </p>
          </div>
          <nav aria-labelledby="f-desks">
            <p id="f-desks" className="kicker !text-mist">Trading desks</p>
            <ul className="mt-4 grid gap-1 text-[0.95rem]">
              {DESKS.map((d) => (
                <li key={d.slug}><Link className="link-u inline-block py-1 text-white/90 hover:text-white" href={`/services/${d.slug}`}>{d.title}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="f-firm">
            <p id="f-firm" className="kicker !text-mist">The firm</p>
            <ul className="mt-4 grid gap-1 text-[0.95rem]">
              {firm.map((l) => (
                <li key={l.href}><Link className="link-u inline-block py-1 text-white/90 hover:text-white" href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="kicker !text-mist">Dealing floor</p>
            <address className="mt-5 grid gap-4 text-[0.95rem] not-italic text-white/90">
              <a href={SITE.address.mapsHref} target="_blank" rel="noopener noreferrer" className="group leading-relaxed">
                {SITE.address.line1},<br />{SITE.address.line2},<br />{SITE.address.city}, {SITE.address.country}
                <span className="mt-1 flex items-center gap-1 text-sm text-signal">Open in Maps <ArrowUpRight size={14} aria-hidden="true" /></span>
              </a>
              <a href={SITE.phoneHref} className="num link-u w-fit py-1">{SITE.phone}</a>
              <a href={SITE.emailHref} className="link-u w-fit py-1">{SITE.email}</a>
            </address>
          </div>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="pointer-events-none select-none overflow-hidden" aria-hidden="true">
        <div className="container-x">
          <svg viewBox="0 0 1000 150" className="w-full translate-y-[18%]" role="presentation" focusable="false">
            <text x="0" y="128" fill="#fff" fillOpacity="0.06" fontSize="168" fontWeight="500" letterSpacing="-11" fontFamily="var(--font-sans)" textLength="1000" lengthAdjust="spacingAndGlyphs">Krosk Partners</text>
          </svg>
        </div>
      </div>

      <div className="relative border-t border-rule-dark bg-ink">
        <div className="container-x flex flex-col gap-4 py-6 text-[0.8125rem] text-mist md:flex-row md:items-center md:justify-between">
          <p>© {year} {SITE.legalName}. All rights reserved.</p>
          <p className="md:max-w-md md:text-center">Market levels shown on this site are indicative only and are not an offer to deal.</p>
          <ul className="flex gap-5">
            <li><Link href="/privacy" className="link-u hover:text-white">Privacy</Link></li>
            <li><Link href="/terms" className="link-u hover:text-white">Terms</Link></li>
            <li><Link href="/sitemap.xml" className="link-u hover:text-white">Sitemap</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
