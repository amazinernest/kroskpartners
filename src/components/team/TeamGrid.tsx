'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowUpRight } from 'lucide-react';
import type { TeamMember } from '@/lib/db/schema';
import { mediaUrl } from '@/lib/media';
import { useMotion } from '../motion/MotionProvider';

const GROUPS = ['All', 'Executive', 'Brokers', 'Governance'] as const;
const LABEL: Record<string, string> = { All: 'Everyone', Executive: 'Executive', Brokers: 'Brokers & desk', Governance: 'Governance & operations' };

export function TeamGrid({ members }: { members: TeamMember[] }) {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  const [active, setActive] = useState<TeamMember | null>(null);
  // First paint shows portraits immediately; the stagger animation only runs when filtering
  const [filtered, setFiltered] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { lenis } = useMotion();
  const shown = group === 'All' ? members : members.filter((m) => m.group === group);

  // Deep links: /team#slug opens that profile
  useEffect(() => {
    const open = () => {
      const slug = decodeURIComponent(location.hash.slice(1));
      const m = members.find((x) => x.slug === slug);
      if (m) setActive(m);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [members]);

  useEffect(() => {
    if (active) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => closeRef.current?.focus());
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    lenis?.start();
    document.body.style.overflow = '';
  }, [active, lenis]); // eslint-disable-line react-hooks/exhaustive-deps

  function openMember(m: TeamMember, el: HTMLElement) {
    lastFocus.current = el;
    setActive(m);
    history.replaceState(null, '', `#${m.slug}`);
  }
  function close() {
    setActive(null);
    history.replaceState(null, '', location.pathname);
    lastFocus.current?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label="Filter team" className="no-scrollbar -mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)]">
        {GROUPS.map((g) => {
          const count = g === 'All' ? members.length : members.filter((m) => m.group === g).length;
          return (
            <button
              key={g}
              role="tab"
              aria-selected={group === g}
              onClick={() => { setFiltered(true); setGroup(g); }}
              className={`flex shrink-0 items-center gap-2 rounded-sm px-4 py-2.5 text-sm transition-colors ${group === g ? 'bg-ink text-white' : 'bg-card ring-1 ring-rule hover:bg-paper-2'}`}
            >
              {LABEL[g]} <span className={`num text-xs ${group === g ? 'text-signal' : 'text-slate'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" aria-label={LABEL[group]}>
      <motion.ul layout className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        <AnimatePresence mode="popLayout">
          {shown.map((m, i) => (
            <motion.li
              layout
              key={m.id}
              initial={filtered ? { opacity: 0, y: 24 } : false}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              id={m.slug}
            >
              <button type="button" onClick={(e) => openMember(m, e.currentTarget)} className="group block w-full text-left" data-cursor="Profile" aria-haspopup="dialog">
                <div className="media-frame relative aspect-[4/5] bg-[#dde1e8]">
                  {m.photo && (
                    <Image src={mediaUrl(m.photo)} alt="" fill sizes="(min-width:1024px) 24vw, (min-width:768px) 32vw, 50vw" className="object-cover object-top grayscale-[35%] transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:grayscale-0" />
                  )}
                  <span className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-sm bg-signal text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <span className="mt-4 block text-[1.1rem] leading-tight tracking-[-0.02em] md:text-[1.25rem]">{m.name}</span>
                <span className="mt-1 block text-[0.8125rem] text-slate">{m.role}</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      </div>

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[110] flex items-end justify-center md:items-center md:p-6">
            <motion.div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-name"
              data-lenis-prevent
              className="relative grid max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-lg bg-card md:grid-cols-[0.9fr_1.1fr] md:rounded-md"
              initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            >
              <div className="relative aspect-[4/3] bg-[#dde1e8] md:aspect-auto md:min-h-[30rem]">
                {active.photo && <Image src={mediaUrl(active.photo)} alt={`Portrait of ${active.name}`} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover object-top" />}
              </div>
              <div className="flex flex-col p-7 md:p-10">
                <button ref={closeRef} type="button" onClick={close} className="ml-auto grid h-10 w-10 place-items-center rounded-sm text-slate hover:bg-paper hover:text-ink" aria-label="Close profile">
                  <X size={20} />
                </button>
                <span className="tag w-fit">{LABEL[active.group]}</span>
                <h2 id="member-name" className="mt-5 text-[clamp(2rem,4vw,2.8rem)] leading-[1.02] tracking-[-0.04em]">{active.name}</h2>
                <p className="mt-2 text-emerald">{active.role}</p>
                <p className="mt-8 text-[1.05rem] leading-relaxed text-slate">{active.bio}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
