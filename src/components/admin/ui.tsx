'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import type { ActionState } from '@/app/admin/actions';

export function Submit({ children, variant = 'ink', className = '' }: { children: string; variant?: 'ink' | 'signal' | 'light' | 'danger'; className?: string }) {
  const { pending } = useFormStatus();
  const styles = { ink: 'bg-ink text-white hover:bg-navy-3', signal: 'bg-signal text-ink', light: 'bg-card ring-1 ring-rule hover:bg-paper', danger: 'bg-[#fbe9e4] text-down hover:bg-[#f6d6cd]' }[variant];
  return (
    <button type="submit" disabled={pending} className={`inline-flex min-h-11 items-center justify-center rounded-sm px-5 text-sm font-medium transition-colors disabled:opacity-60 ${styles} ${className}`}>
      {pending ? 'Working…' : children}
    </button>
  );
}

export function Notice({ state }: { state: ActionState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p role={state.error ? 'alert' : 'status'} className={`rounded-sm px-4 py-3 text-sm ${state.error ? 'bg-[#fbe9e4] text-down' : 'bg-[#e6f4ea] text-emerald'}`}>
      {state.error ?? state.ok}
    </p>
  );
}

/** Form bound to a server action, showing its result inline. */
export function ActionForm({ action, children, className = '', resetOnOk, encType }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; children: (state: ActionState) => React.ReactNode; className?: string; resetOnOk?: boolean; encType?: boolean }) {
  const [state, formAction] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (resetOnOk && state?.ok) ref.current?.reset(); }, [state, resetOnOk]);
  return (
    <form ref={ref} action={formAction} className={className} {...(encType ? { encType: 'multipart/form-data' } : {})}>
      {children(state)}
    </form>
  );
}

export function Confirm({ action, label, message, variant = 'danger' }: { action: () => Promise<void>; label: string; message: string; variant?: 'danger' | 'light' }) {
  return (
    <form action={action} onSubmit={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      <Submit variant={variant}>{label}</Submit>
    </form>
  );
}
