'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { RfqForm } from '../forms/RfqForm';

export default function RfqDialog({ isOpen, onClose, desk, formKey }: { isOpen: boolean; onClose: () => void; desk?: string; formKey: number }) {
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>('input:not([tabindex="-1"])')?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([tabindex="-1"]), select, textarea');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rfq-title"
            data-lenis-prevent
            className="relative max-h-[92dvh] w-full max-w-[44rem] overflow-y-auto rounded-t-lg bg-card p-6 shadow-pop sm:rounded-md sm:p-10"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 260 }}
          >
            <button type="button" onClick={onClose} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-sm text-slate hover:bg-paper hover:text-ink" aria-label="Close">
              <X size={20} />
            </button>
            <span className="tag tag-dot tag-light-dot">Request for quote</span>
            <h2 id="rfq-title" className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)] leading-[1.05] tracking-[-0.04em]">Tell us what you need to move.</h2>
            <p className="mt-3 max-w-lg text-slate">Your request goes to the dealing desk in Lekki. Your identity is not shown to any counterparty before a trade is affirmed.</p>
            <div className="mt-8"><RfqForm key={formKey} desk={desk} onDone={onClose} /></div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
