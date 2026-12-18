'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { slugify } from '@/lib/format';

export function FaqList({ groups }: { groups: { group: string; items: { q: string; a: string }[] }[] }) {
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) setOpen(h);
  }, []);
  return (
    <div className="grid gap-16">
      {groups.map((g) => (
        <section key={g.group} aria-labelledby={`g-${slugify(g.group)}`} className="grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <h2 id={`g-${slugify(g.group)}`} className="kicker lg:pt-7">{g.group}</h2>
          <div className="border-t border-rule">
            {g.items.map((it) => {
              const id = slugify(it.q);
              const isOpen = open === id;
              return (
                <div key={id} id={id} className="scroll-mt-28 border-b border-rule">
                  <h3>
                    <button type="button" className="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={isOpen} aria-controls={`${id}-a`} onClick={() => setOpen(isOpen ? null : id)}>
                      <span className="text-[clamp(1.15rem,1.8vw,1.45rem)] leading-snug tracking-[-0.02em]">{it.q}</span>
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-sm border border-rule transition-all duration-500 ${isOpen ? 'rotate-45 border-ink bg-ink text-signal' : ''}`} aria-hidden="true"><Plus size={18} /></span>
                    </button>
                  </h3>
                  <div id={`${id}-a`} role="region" aria-labelledby={id} className="grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)]" style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}>
                    <div className="overflow-hidden"><p className="max-w-2xl pb-7 text-[1.05rem] leading-relaxed text-slate">{it.a}</p></div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
