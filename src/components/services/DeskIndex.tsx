'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Desk } from '@/lib/content/desks';

/** Big list of desks. On fine pointers, the hovered desk's artwork follows the cursor. */
export function DeskIndex({ desks }: { desks: Desk[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = float.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    let xTo: ((v: number) => void) | null = null;
    let yTo: ((v: number) => void) | null = null;
    import('gsap').then(({ default: gsap }) => {
      xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
      yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    });
    const move = (e: PointerEvent) => { xTo?.(e.clientX); yTo?.(e.clientY); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <div className="relative">
      <ul ref={list} className="border-t border-rule" onMouseLeave={() => setHover(null)}>
        {desks.map((d, i) => (
          <li key={d.slug} className="border-b border-rule" onMouseEnter={() => setHover(i)}>
            <Link href={`/services/${d.slug}`} className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 md:grid-cols-[5rem_1.2fr_1fr_auto] md:py-10">
              <span className="num text-sm text-emerald">{d.number}</span>
              <span className={`text-[clamp(1.7rem,4vw,3.4rem)] leading-[1] tracking-[-0.045em] transition-all duration-500 ${hover !== null && hover !== i ? 'text-ink/30' : ''} group-hover:translate-x-2`}>
                {d.shortTitle}
              </span>
              <span className="hidden text-[0.95rem] text-slate md:block">{d.tagline}</span>
              <span className="grid h-12 w-12 place-items-center rounded-sm border border-rule transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-signal" aria-hidden="true">
                <ArrowUpRight size={20} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={float} className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block" aria-hidden="true">
        <div className={`-translate-x-1/2 -translate-y-1/2 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${hover === null ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`}>
          <div className="relative h-[15rem] w-[20rem] overflow-hidden rounded-sm shadow-pop">
            {desks.map((d, i) => (
              <Image key={d.slug} src={d.art} alt="" fill sizes="320px" className={`object-cover transition-opacity duration-500 ${hover === i ? 'opacity-100' : 'opacity-0'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
