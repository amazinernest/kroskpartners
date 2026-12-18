'use client';

import { useEffect, useRef, useState } from 'react';

/** A small signal-coloured dot that trails the pointer and expands with a label over [data-cursor] targets. Fine pointers only. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const ok = window.matchMedia('(pointer: fine) and (hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(ok);
  }, []);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    let xTo = (v: number) => { el.style.translate = `${v}px ${el.style.translate.split(' ')[1] ?? '0px'}`; };
    let yTo = (v: number) => { el.style.translate = `${el.style.translate.split(' ')[0] || '0px'} ${v}px`; };
    import('gsap').then(({ default: gsap }) => {
      xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
      yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement)?.closest?.('[data-cursor]') as HTMLElement | null;
      setLabel(t?.dataset.cursor ?? '');
      el.classList.toggle('is-hidden', Boolean((e.target as HTMLElement)?.closest?.('input, textarea, select, iframe')));
    };
    const leave = () => el.classList.add('is-hidden');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className={`cursor-dot is-hidden ${label ? 'is-label' : ''}`} aria-hidden="true">{label}</div>;
}
