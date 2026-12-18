'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Phone, ArrowUpRight } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { NAV, SITE } from '@/lib/content/site';
import { DESKS } from '@/lib/content/desks';
import { RfqButton } from './RfqProvider';
import { useMotion } from '../motion/MotionProvider';

export function Header() {
  const pathname = usePathname();
  const [dark, setDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [desks, setDesks] = useState(false);
  const desksRef = useRef<HTMLLIElement>(null);
  const hoverOpenedAt = useRef(0);
  const { lenis } = useMotion();

  // Theme follows the section beneath the header; hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 420);
        lastY = y;
      }
      const probe = 38;
      const sections = document.querySelectorAll<HTMLElement>('[data-header-theme]');
      let theme = 'light';
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) theme = s.dataset.headerTheme!;
      });
      setDark(theme === 'dark');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [pathname]);

  useEffect(() => { setMenu(false); setDesks(false); }, [pathname]);

  useEffect(() => {
    if (menu) { lenis?.stop(); document.body.style.overflow = 'hidden'; }
    else { lenis?.start(); document.body.style.overflow = ''; }
  }, [menu, lenis]);

  useEffect(() => {
    if (!desks) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDesks(false);
    const onClick = (e: MouseEvent) => !desksRef.current?.contains(e.target as Node) && setDesks(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, [desks]);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const onDark = dark && !menu;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-transform duration-500 ease-[var(--ease-out-expo)] ${hidden && !menu && !desks ? '-translate-y-full' : ''}`}
      >
        <div
          className={`absolute inset-0 -z-10 transition-opacity duration-500 ${scrolled && !menu ? 'opacity-100' : 'opacity-0'} ${onDark ? 'bg-ink/75' : 'bg-paper/85'} backdrop-blur-xl`}
          aria-hidden="true"
        />
        <div className={`container-x flex h-[var(--header-h)] items-center justify-between gap-6 transition-colors duration-500 ${onDark || menu ? 'text-white' : 'text-ink'}`}>
          <Link href="/" className="relative z-10 py-2" aria-label={`${SITE.name} — home`}>
            <Logo tone={onDark || menu ? 'light' : 'dark'} />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className={`flex items-center gap-1 rounded-sm p-1 text-[0.9rem] transition-colors duration-500 ${onDark ? 'bg-white/[0.07] ring-1 ring-white/10' : 'bg-card ring-1 ring-rule'} backdrop-blur-md`}>
              {NAV.map((item) =>
                'children' in item ? (
                  <li key={item.href} ref={desksRef} className="relative" onMouseEnter={() => { if (!desks) hoverOpenedAt.current = Date.now(); setDesks(true); }} onMouseLeave={() => setDesks(false)}>
                    <button
                      type="button"
                      className={`flex items-center gap-1.5 rounded-[3px] px-3.5 py-2 transition-colors ${active(item.href) ? (onDark ? 'bg-white/12' : 'bg-paper-2') : onDark ? 'hover:bg-white/10' : 'hover:bg-paper'}`}
                      aria-expanded={desks}
                      aria-controls="desks-menu"
                      onClick={() => (Date.now() - hoverOpenedAt.current < 600 ? setDesks(true) : setDesks((v) => !v))}
                    >
                      {item.label}
                      <ChevronDown size={14} className={`transition-transform duration-300 ${desks ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    <div
                      id="desks-menu"
                      className={`absolute left-1/2 top-full w-[min(44rem,80vw)] -translate-x-1/2 pt-3 transition-all duration-300 ease-[var(--ease-out-expo)] ${desks ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'}`}
                      {...(!desks ? { inert: true } : {})}
                    >
                          <div className="grid grid-cols-2 gap-1 rounded-md bg-card p-2 text-ink shadow-pop ring-1 ring-rule">
                            {DESKS.map((d) => (
                              <Link key={d.slug} href={`/services/${d.slug}`} className="group rounded-sm p-4 transition-colors hover:bg-paper">
                                <span className="num text-xs text-emerald">{d.number}</span>
                                <span className="mt-2 flex items-center justify-between gap-2 text-[1rem] font-medium tracking-[-0.02em]">
                                  {d.title}
                                  <ArrowUpRight size={16} className="opacity-0 transition-all group-hover:opacity-100" aria-hidden="true" />
                                </span>
                                <span className="mt-1 block text-[0.8125rem] leading-snug text-slate">{d.tagline}</span>
                              </Link>
                            ))}
                            <Link href="/services" className="col-span-2 flex items-center justify-between rounded-sm bg-ink px-4 py-3 text-sm text-white hover:bg-navy-3">
                              Compare all four desks <ArrowUpRight size={16} aria-hidden="true" />
                            </Link>
                          </div>
                    </div>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active(item.href) ? 'page' : undefined}
                      className={`block rounded-[3px] px-3.5 py-2 transition-colors ${active(item.href) ? (onDark ? 'bg-white/12' : 'bg-paper-2') : onDark ? 'hover:bg-white/10' : 'hover:bg-paper'}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-3">
            <a href={SITE.phoneHref} className="hidden items-center gap-2 text-sm xl:flex" aria-label={`Call the desk on ${SITE.phone}`}>
              <Phone size={15} aria-hidden="true" />
              <span className="num">{SITE.phone}</span>
            </a>
            <Link href="/contact" aria-current={active('/contact') ? 'page' : undefined} className="link-u hidden text-sm md:block">Contact</Link>
            <div className="hidden sm:block">
              <RfqButton size="sm" />
            </div>
            <button
              type="button"
              className={`grid h-11 w-11 place-items-center rounded-sm lg:hidden ${onDark || menu ? 'bg-white/10' : 'bg-ink text-white'}`}
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu((m) => !m)}
            >
              <span className="relative block h-3 w-5" aria-hidden="true">
                <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ${menu ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ${menu ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

          <div
            id="mobile-menu"
            className={`fixed inset-0 z-[90] overflow-y-auto bg-ink text-white transition-[clip-path,visibility] duration-700 ease-[var(--ease-in-out-quart)] lg:hidden ${menu ? 'visible [clip-path:inset(0_0_0%_0)]' : 'invisible [clip-path:inset(0_0_100%_0)]'}`}
            data-lenis-prevent
            {...(!menu ? { inert: true } : {})}
          >
            <nav aria-label="Mobile" className="container-x flex min-h-full flex-col pb-10 pt-[calc(var(--header-h)+1.5rem)]">
              <ul className="border-t border-white/10">
                {[{ label: 'Home', href: '/' }, ...NAV, { label: 'FAQ', href: '/faq' }, { label: 'Contact', href: '/contact' }].map((item, i) => (
                  <li
                    key={item.href}
                    className={`border-b border-white/10 transition-all duration-700 ease-[var(--ease-out-expo)] ${menu ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
                    style={{ transitionDelay: menu ? `${250 + i * 50}ms` : '0ms' }}
                  >
                    <Link href={item.href} className="flex items-baseline justify-between py-4 text-[clamp(1.8rem,8vw,2.6rem)] leading-none tracking-[-0.04em]" aria-current={active(item.href) ? 'page' : undefined}>
                      {item.label}
                      <span className="num text-xs text-mist">{String(i + 1).padStart(2, '0')}</span>
                    </Link>
                    {'children' in item && (
                      <ul className="grid grid-cols-2 gap-2 pb-4">
                        {DESKS.map((d) => (
                          <li key={d.slug}>
                            <Link href={`/services/${d.slug}`} className="block rounded-sm bg-white/[0.06] px-3 py-3 text-sm leading-tight">{d.shortTitle}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className={`mt-auto pt-10 transition-opacity delay-500 duration-500 ${menu ? 'opacity-100' : 'opacity-0'}`}>
                <RfqButton className="w-full justify-start" />
                <div className="mt-8 grid gap-1 text-sm text-mist">
                  <a href={SITE.phoneHref} className="num text-white">{SITE.phone}</a>
                  <a href={SITE.emailHref} className="text-white">{SITE.email}</a>
                  <span>{SITE.hours}</span>
                </div>
              </div>
            </nav>
          </div>
    </>
  );
}
