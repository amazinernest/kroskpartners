'use client';

import { useEffect, useRef } from 'react';

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = document.getElementById('article-body');
    const update = () => {
      if (!target || !bar.current) return;
      const r = target.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / r.height));
      bar.current.style.transform = `scaleX(${p})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div ref={bar} className="fixed inset-x-0 top-0 z-[101] h-[3px] origin-left bg-emerald" style={{ transform: 'scaleX(0)' }} aria-hidden="true" />;
}
