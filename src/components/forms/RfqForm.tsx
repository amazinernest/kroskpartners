'use client';

import { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '../ui/Button';
import { Field, Honeypot, Consent, submitForm } from './Field';
import { COUNTERPARTY_CATEGORIES, MANDATE_TYPES, SITE } from '@/lib/content/site';
import { RFQ_DESKS } from '@/lib/content/desks';

export function RfqForm({ desk, onDone }: { desk?: string; onDone?: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [ref, setRef] = useState('');
  const [message, setMessage] = useState('');
  const startedAt = useRef(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    setErrors({});
    try {
      const res = await submitForm('/api/rfq', e.currentTarget, startedAt.current);
      if (res.ok) {
        setRef(res.data.reference ?? '');
        setState('done');
      } else {
        setErrors(res.data.errors ?? {});
        setMessage(res.data.message ?? 'Please check the highlighted fields.');
        setState('error');
      }
    } catch {
      setMessage(`We couldn't reach the server. Please call the desk on ${SITE.phone}.`);
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="py-4" role="status" aria-live="polite">
        <div className="mb-6 grid h-12 w-12 place-items-center rounded-sm bg-signal text-ink"><Check size={22} /></div>
        <h3 className="text-h3">Request received</h3>
        <p className="mt-3 max-w-md text-slate">
          A broker will come back to you on the number you gave during desk hours ({SITE.hours}). For anything time-critical, call {SITE.phone}.
        </p>
        <div className="mt-6 flex items-center justify-between gap-4 rounded-sm border border-rule bg-paper px-4 py-3">
          <div>
            <div className="kicker">Your reference</div>
            <div className="num mt-1 text-lg">{ref}</div>
          </div>
          <button type="button" onClick={() => navigator.clipboard?.writeText(ref)} className="inline-flex items-center gap-2 text-sm text-slate hover:text-ink" aria-label="Copy reference">
            <Copy size={16} /> Copy
          </button>
        </div>
        {onDone && <Button className="mt-8" onClick={onDone}>Close</Button>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5">
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="institution" label="Institution" required error={errors.institution} className="sm:col-span-2">
          {(p) => <input {...p} className="field" autoComplete="organization" placeholder="Name of your institution" />}
        </Field>
        <Field name="name" label="Trader name" required error={errors.name}>
          {(p) => <input {...p} className="field" autoComplete="name" />}
        </Field>
        <Field name="phone" label="Desk phone or Bloomberg ID" required error={errors.phone}>
          {(p) => <input {...p} className="field" autoComplete="tel" inputMode="tel" placeholder="+234 …" />}
        </Field>
        <Field name="email" label="Email" error={errors.email} hint="Optional">
          {(p) => <input {...p} type="email" className="field" autoComplete="email" />}
        </Field>
        <Field name="category" label="Counterparty type" required error={errors.category}>
          {(p) => (
            <select {...p} className="field" defaultValue="">
              <option value="" disabled>Select…</option>
              {COUNTERPARTY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Field name="desk" label="Desk" required error={errors.desk}>
          {(p) => (
            <select {...p} className="field" defaultValue={desk && (RFQ_DESKS as readonly string[]).includes(desk) ? desk : ''}>
              <option value="" disabled>Select…</option>
              {RFQ_DESKS.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Field name="mandate" label="Request" required error={errors.mandate}>
          {(p) => (
            <select {...p} className="field" defaultValue={MANDATE_TYPES[0]}>
              {MANDATE_TYPES.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Field name="notional" label="Size (face value)" required error={errors.notional}>
          {(p) => <input {...p} className="field" placeholder="e.g. ₦500,000,000 or $1,000,000" />}
        </Field>
        <Field name="instrument" label="Instrument or maturity" error={errors.instrument} hint="Optional. For example FGN 2034 or 364-day NTB">
          {(p) => <input {...p} className="field" />}
        </Field>
      </div>
      <Consent error={errors.consent} />
      {state === 'error' && <p className="rounded-sm bg-[#fbe9e4] px-4 py-3 text-sm text-down" role="alert">{message}</p>}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button type="submit" variant="signal" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send request'}</Button>
        <p className="text-[0.8125rem] text-slate">Indications only become trades once affirmed with a broker.</p>
      </div>
    </form>
  );
}
