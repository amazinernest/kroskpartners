'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useMotion } from '../motion/MotionProvider';
import { Button } from '../ui/Button';

const RfqDialog = dynamic(() => import('./RfqDialog'), { ssr: false });

const Ctx = createContext<{ open: (desk?: string) => void }>({ open: () => {} });
export const useRfq = () => useContext(Ctx);

export function RfqProvider({ children }: { children: React.ReactNode }) {
  const [desk, setDesk] = useState<string | undefined>();
  const [isOpen, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [key, setKey] = useState(0);
  const lastFocus = useRef<HTMLElement | null>(null);
  const { lenis } = useMotion();

  const open = useCallback((d?: string) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setDesk(d);
    setKey((k) => k + 1);
    setMounted(true);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!mounted) return;
    if (isOpen) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
      lastFocus.current?.focus?.();
    }
  }, [isOpen, lenis, mounted]);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {/* The dialog (and its animation library) is only downloaded the first time someone asks for a quote */}
      {mounted && <RfqDialog isOpen={isOpen} onClose={close} desk={desk} formKey={key} />}
    </Ctx.Provider>
  );
}

export function RfqButton({ desk, label = 'Request a quote', variant = 'signal', size, className, magnetic }: { desk?: string; label?: string; variant?: 'signal' | 'ink' | 'light' | 'ghost-dark'; size?: 'sm' | 'md'; className?: string; magnetic?: boolean }) {
  const { open } = useRfq();
  return <Button variant={variant} size={size} className={className} magnetic={magnetic} onClick={() => open(desk)} aria-haspopup="dialog">{label}</Button>;
}
