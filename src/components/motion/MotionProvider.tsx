'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import type { SplitText as SplitTextType } from 'gsap/SplitText';

// GSAP, its plugins and Lenis are loaded after hydration so they never block first paint or input.
const loadMotion = () =>
  Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText'), import('lenis')]).then(([g, st, sp, l]) => {
    g.default.registerPlugin(st.ScrollTrigger, sp.SplitText);
    return { gsap: g.default, ScrollTrigger: st.ScrollTrigger, SplitText: sp.SplitText, Lenis: l.default };
  });

type Ctx = { lenis: Lenis | null; reduced: boolean };
const MotionCtx = createContext<Ctx>({ lenis: null, reduced: true });
export const useMotion = () => useContext(MotionCtx);

/**
 * One place that owns scrolling and scroll-linked animation.
 * Pages opt in declaratively with data attributes:
 *   data-reveal            fade + rise when entering the viewport (siblings stagger)
 *   data-split             headline split into masked lines that rise in
 *   data-mask-reveal       clip-path reveal for media; child <img> settles from 1.2x
 *   data-parallax="0.12"   vertical drift while scrolling (fraction of height)
 *   data-counter="60"      counts up from 0 (data-decimals, data-prefix, data-suffix)
 *   data-scrub-words       words brighten as the paragraph scrolls through
 *   data-magnetic          element follows the pointer slightly (fine pointers only)
 * Everything is skipped under prefers-reduced-motion; content is visible by default.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [reduced, setReduced] = useState(true);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scroll (desktop & touch both get native-feeling inertia via Lenis' defaults)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = mq.matches;
    setReduced(isReduced);
    if (isReduced) {
      document.documentElement.classList.remove('motion-ok');
      return;
    }
    document.documentElement.classList.add('motion-ok', 'motion-ready');
    let cleanup = () => {};
    let cancelled = false;
    loadMotion().then(({ gsap, ScrollTrigger, Lenis }) => {
      if (cancelled) return;
      const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      lenisRef.current = l;
      setLenis(l);
      l.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => l.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => { gsap.ticker.remove(tick); l.destroy(); lenisRef.current = null; };
    });
    return () => { cancelled = true; cleanup(); };
  }, []);

  // Reset scroll on route change (Lenis keeps its own position)
  useEffect(() => {
    if (!window.location.hash) lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  // Scan the page for declarative animations on every route
  useEffect(() => {
    if (reduced) return;
    const splits: SplitTextType[] = [];
    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    const cleanups: (() => void)[] = [];
    let t = 0;
    let refresh = () => {};
    // Set up scroll animations once the main thread is idle, keeping hydration fast
    const setup = () => loadMotion().then(({ gsap, ScrollTrigger, SplitText }) => {
    if (cancelled) return;
    refresh = () => ScrollTrigger.refresh();
    const context = gsap.context(() => {});
    ctx = context;
    const lazy = (selector: string, init: (el: HTMLElement) => void) => {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          context.add(() => init(e.target as HTMLElement));
        }),
        { rootMargin: '30% 0px' },
      );
      document.querySelectorAll(selector).forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    };
    context.add(() => {
      // Masked line reveals for headings — split lazily as each heading nears the viewport,
      // so no single long task splits every heading on the page.
      lazy('[data-split]', (el) => {
        const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' });
        splits.push(split);
        gsap.set(el, { opacity: 1 });
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.15,
          ease: 'expo.out',
          stagger: 0.09,
          delay: Number(el.dataset.splitDelay ?? 0),
          scrollTrigger: el.dataset.split === 'load' ? undefined : { trigger: el, start: 'top 88%', once: true },
        });
      });

      // Batched fade/rise for generic blocks
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%',
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
      });

      // Media masks
      gsap.utils.toArray<HTMLElement>('[data-mask-reveal]').forEach((el) => {
        const img = el.querySelector('img, canvas');
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        tl.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' });
        if (img) tl.from(img, { scale: 1.22, duration: 1.8, ease: 'expo.out' }, 0.1);
      });

      // Parallax drift
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amt = Number(el.dataset.parallax || 0.12);
        gsap.fromTo(el, { yPercent: -amt * 50 }, {
          yPercent: amt * 50,
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      // Count-up numbers
      gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
        const target = Number(el.dataset.counter);
        const decimals = Number(el.dataset.decimals ?? 0);
        const obj = { v: 0 };
        const render = () => (el.textContent = `${el.dataset.prefix ?? ''}${obj.v.toFixed(decimals)}${el.dataset.suffix ?? ''}`);
        render();
        gsap.to(obj, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: render, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      });

      // Statement paragraphs that light up word by word
      lazy('[data-scrub-words]', (el) => {
        const split = new SplitText(el, { type: 'words', aria: 'none' });
        splits.push(split);
        gsap.fromTo(split.words, { opacity: 0.5 }, {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
        });
      });
    });

    // Magnetic buttons
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (fine) {
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => { xTo(0); yTo(0); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
      });
    }

    // Recalculate after fonts and images settle
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    t = window.setTimeout(refresh, 600);
    });

    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(setup, { timeout: 900 }) : window.setTimeout(setup, 200);

    return () => {
      cancelled = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle); else window.clearTimeout(idle);
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
      cleanups.forEach((c) => c());
      splits.forEach((s) => s.revert());
      ctx?.revert();
    };
  }, [pathname, reduced]);

  return <MotionCtx.Provider value={{ lenis, reduced }}>{children}</MotionCtx.Provider>;
}
