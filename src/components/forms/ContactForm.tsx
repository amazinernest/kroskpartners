'use client';

import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { Field, Honeypot, Consent, submitForm } from './Field';
import { CONTACT_TOPICS, COUNTERPARTY_CATEGORIES, SITE } from '@/lib/content/site';

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [ref, setRef] = useState('');
  const [message, setMessage] = useState('');
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    setErrors({});
    try {
      const res = await submitForm('/api/contact', e.currentTarget, startedAt.current);
      if (res.ok) { setRef(res.data.reference ?? ''); setState('done'); }
      else {
        setErrors(res.data.errors ?? {});
        setMessage(res.data.message ?? 'Please check the highlighted fields.');
        setState('error');
        requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      }
    } catch {
      setMessage(`We couldn't reach the server. Please email ${SITE.email} or call ${SITE.phone}.`);
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-sm bg-card p-8 ring-1 ring-rule md:p-12" role="status" aria-live="polite">
        <div className="grid h-12 w-12 place-items-center rounded-sm bg-signal"><Check size={22} /></div>
        <h2 className="mt-6 text-h3">Thank you — your message is with the desk.</h2>
        <p className="mt-3 max-w-lg text-slate">We’ll respond during desk hours ({SITE.hours}). Quote this reference if you follow up:</p>
        <p className="num mt-4 inline-block rounded-sm bg-paper px-4 py-2 text-lg">{ref}</p>
        <div className="mt-8"><Button variant="light" onClick={() => { setState('idle'); startedAt.current = Date.now(); }}>Send another message</Button></div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative grid gap-6 rounded-sm bg-card p-6 ring-1 ring-rule md:p-10" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="text-h3">Send the desk a message</h2>
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="institution" label="Institution" required error={errors.institution}>
          {(p) => <input {...p} className="field" autoComplete="organization" />}
        </Field>
        <Field name="name" label="Your name" required error={errors.name}>
          {(p) => <input {...p} className="field" autoComplete="name" />}
        </Field>
        <Field name="email" label="Work email" required error={errors.email}>
          {(p) => <input {...p} type="email" className="field" autoComplete="email" />}
        </Field>
        <Field name="phone" label="Phone" required error={errors.phone}>
          {(p) => <input {...p} type="tel" className="field" autoComplete="tel" placeholder="+234 …" />}
        </Field>
        <Field name="category" label="Your organisation" required error={errors.category}>
          {(p) => (
            <select {...p} className="field" defaultValue="">
              <option value="" disabled>Select…</option>
              {COUNTERPARTY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Field name="topic" label="Desk or topic" required error={errors.topic}>
          {(p) => (
            <select {...p} className="field" defaultValue={defaultTopic && (CONTACT_TOPICS as readonly string[]).includes(defaultTopic) ? defaultTopic : ''}>
              <option value="" disabled>Select…</option>
              {CONTACT_TOPICS.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Field name="message" label="Message" required error={errors.message} className="sm:col-span-2">
          {(p) => <textarea {...p} rows={5} className="field resize-y" />}
        </Field>
      </div>
      <Consent error={errors.consent} />
      {state === 'error' && <p className="rounded-sm bg-[#fbe9e4] px-4 py-3 text-sm text-down" role="alert">{message}</p>}
      <div><Button type="submit" variant="ink" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</Button></div>
    </form>
  );
}
