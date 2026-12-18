import type { ReactNode } from 'react';

type Base = { name: string; label: string; error?: string; hint?: string; required?: boolean; className?: string };

export function Field({ name, label, error, hint, required, className = '', children }: Base & { children: (p: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string; name: string; required?: boolean }) => ReactNode }) {
  const id = `f-${name}`;
  const describedBy = [error ? `${id}-err` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-down" aria-hidden="true"> *</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, name, required })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[0.8125rem] text-slate">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

/** Off-screen honeypot. Real users never see or fill it. */
export function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label htmlFor="company_website">Leave this field empty</label>
      <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}

export function Consent({ error }: { error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-[0.875rem] leading-snug text-slate">
        <input type="checkbox" name="consent" value="true" required className="mt-0.5 h-5 w-5 shrink-0 accent-emerald" aria-invalid={Boolean(error)} />
        <span>
          I agree that Krosk Partners may store these details and contact me about this request, as described in the{' '}
          <a href="/privacy" className="text-ink underline underline-offset-2">privacy notice</a>.
        </span>
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export async function submitForm(url: string, form: HTMLFormElement, startedAt: number) {
  const fd = new FormData(form);
  const body: Record<string, unknown> = Object.fromEntries(fd.entries());
  body.consent = fd.get('consent') === 'true';
  body.startedAt = startedAt;
  body.sourcePath = window.location.pathname;
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data } as { ok: boolean; status: number; data: { reference?: string; errors?: Record<string, string>; message?: string } };
}
