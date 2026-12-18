'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/** Thin progress bar shown between clicking an internal link and the next route rendering. */
export function NavProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const search = useSearchParams();
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      const el = bar.current;
      if (!el) return;
      el.style.transition = 'none';
      el.style.opacity = '1';
      el.style.transform = 'scaleX(0.05)';
      requestAnimationFrame(() => {
        el.style.transition = 'transform 8s cubic-bezier(.08,.82,.17,1)';
        el.style.transform = 'scaleX(0.85)';
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const el = bar.current;
    if (!el || el.style.opacity !== '1') return;
    el.style.transition = 'transform .35s ease-out, opacity .4s ease .3s';
    el.style.transform = 'scaleX(1)';
    el.style.opacity = '0';
    if (timer.current) window.clearTimeout(timer.current);
  }, [pathname, search]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[150] h-[2px] origin-left bg-signal opacity-0"
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
