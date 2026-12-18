'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Loads the WebGL yield surface only after the page is idle, on screens wide
 * enough to benefit, and never under reduced motion. Until then (and on phones)
 * the pre-rendered poster of the same scene is shown.
 */
export function YieldSurface() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 768px)').matches;
    // Skip the live scene without hardware acceleration (software rasterisers would burn CPU);
    // the poster of the same scene stays in place.
    const gl = (() => {
      try {
        const ctx = document.createElement('canvas').getContext('webgl2');
        if (!ctx) return false;
        const info = ctx.getExtension('WEBGL_debug_renderer_info');
        const renderer = info ? String(ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
        return !/swiftshader|llvmpipe|software/i.test(renderer);
      } catch { return false; }
    })();
    if (reduced || !wide || !gl) return;

    let dispose: (() => void) | undefined;
    let cancelled = false;
    const start = () =>
      import('@/lib/three/yieldSurface').then(({ mountYieldSurface }) => {
        if (cancelled) return;
        const s = mountYieldSurface(canvas, { interactive: true });
        dispose = s.dispose;
        requestAnimationFrame(() => setLive(true));
      });
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    // Start on the first sign of interaction, or after a few seconds, so it never competes with page load
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      window.removeEventListener('pointermove', go);
      window.removeEventListener('scroll', go);
      w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1500 }) : start();
    };
    window.addEventListener('pointermove', go, { once: true, passive: true });
    window.addEventListener('scroll', go, { once: true, passive: true });
    const id = window.setTimeout(go, 3500);
    return () => { cancelled = true; window.clearTimeout(id); window.removeEventListener('pointermove', go); window.removeEventListener('scroll', go); dispose?.(); };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full transition-opacity duration-[1600ms] ${live ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
