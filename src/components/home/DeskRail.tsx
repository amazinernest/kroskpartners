'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Desk } from '@/lib/content/desks';


/** Desktop: the section pins and the four desks travel horizontally with scroll. Smaller screens: a swipeable snap rail. */
export function DeskRail({ desks }: { desks: Desk[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mm: { revert: () => void } | undefined;
    let cancelled = false;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ default: gsap }, { ScrollTrigger }]) => {
    if (cancelled) return;
    gsap.registerPlugin(ScrollTrigger);
    const m = gsap.matchMedia();
    mm = m;
    m.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!;
      const distance = () => t.scrollWidth - t.clientWidth;
      const tween = gsap.to(t.children, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar.current && (bar.current.style.transform = `scaleX(${self.progress})`),
        },
      });
      // inner image drift while travelling
      t.querySelectorAll<HTMLElement>('[data-rail-img]').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    });
    return () => { cancelled = true; mm?.revert(); };
  }, []);

  return (
    <section ref={section} className="relative overflow-hidden bg-paper py-20 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0" aria-labelledby="desks-title" data-header-theme="light">
      <div className="container-x flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="tag tag-dot tag-light-dot" data-reveal>Trading desks</span>
          <h2 id="desks-title" className="mt-5 max-w-[16ch] text-h2" data-split>Four desks. One standard of execution.</h2>
        </div>
        <div className="flex items-center gap-5 md:pb-2" data-reveal>
          <div className="hidden h-px w-40 overflow-hidden bg-rule lg:block" aria-hidden="true">
            <div ref={bar} className="h-full origin-left bg-ink" style={{ transform: 'scaleX(0)' }} />
          </div>
          <Link href="/services" className="link-u inline-block py-2 text-sm font-medium">Compare all desks</Link>
        </div>
      </div>

      <div
        ref={track}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:mt-14 lg:snap-none lg:overflow-visible"
        style={{ scrollPaddingInline: 'var(--gutter)' }}
      >
        {desks.map((d) => (
          <article key={d.slug} className="group relative flex w-[85vw] shrink-0 snap-start flex-col overflow-hidden rounded-sm bg-ink text-white sm:w-[60vw] lg:h-[min(62vh,40rem)] lg:w-[min(58vw,56rem)] lg:flex-row">
            <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:w-[52%]">
              <div data-rail-img className="absolute inset-[-6%]">
                <Image src={d.art} alt={d.artAlt} fill sizes="(min-width:1024px) 30vw, 85vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" />
              </div>
              <span className="num absolute left-5 top-5 text-sm text-signal">{d.number} / 04</span>
            </div>
            <div className="flex flex-1 flex-col p-6 md:p-8 lg:p-10">
              <h3 className="text-h3">{d.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{d.tagline}</p>
              <ul className="mt-6 hidden gap-2 text-[0.875rem] text-white/85 md:grid">
                {d.instruments.map((i) => (
                  <li key={i} className="flex gap-3 border-t border-white/10 pt-2"><span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-signal" aria-hidden="true" />{i}</li>
                ))}
              </ul>
              <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                {(() => {
                  const s = d.specs.find((x) => /settle|custody/i.test(x.label)) ?? d.specs[0];
                  return (
                    <div>
                      <div className="kicker !text-mist">{s.label}</div>
                      <div className="mt-1 text-[0.95rem]">{s.value}</div>
                    </div>
                  );
                })()}
                <Link href={`/services/${d.slug}`} className="grid h-12 w-12 place-items-center rounded-sm bg-signal text-ink transition-transform duration-500 group-hover:rotate-45 after:absolute after:inset-0" aria-label={`${d.title} desk`} data-cursor="View">
                  <ArrowUpRight size={20} />
                </Link>
              </div>
            </div>
          </article>
        ))}
        <div className="w-px shrink-0 lg:hidden" aria-hidden="true" />
      </div>
    </section>
  );
}
