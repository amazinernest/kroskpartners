type P = { name: string; label: string; error?: string; hint?: string; className?: string };

export function AField({ name, label, error, hint, className = '', ...rest }: P & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={`a-${name}`} className="field-label">{label}</label>
      <input id={`a-${name}`} name={name} className="field" aria-invalid={Boolean(error)} {...rest} />
      {hint && !error && <p className="mt-1.5 text-xs text-slate">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function ATextarea({ name, label, error, hint, className = '', ...rest }: P & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label htmlFor={`a-${name}`} className="field-label">{label}</label>
      <textarea id={`a-${name}`} name={name} className="field" aria-invalid={Boolean(error)} {...rest} />
      {hint && !error && <p className="mt-1.5 text-xs text-slate">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function ASelect({ name, label, error, options, className = '', ...rest }: P & { options: readonly string[] | { v: string; l: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={className}>
      <label htmlFor={`a-${name}`} className="field-label">{label}</label>
      <select id={`a-${name}`} name={name} className="field" aria-invalid={Boolean(error)} {...rest}>
        {options.map((o) => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>))}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: 'slate' | 'green' | 'amber' | 'red' | 'ink' }) {
  const t = { slate: 'bg-paper-2 text-slate', green: 'bg-[#e6f4ea] text-emerald', amber: 'bg-[#fdf1d8] text-[#8a5a00]', red: 'bg-[#fbe9e4] text-down', ink: 'bg-ink text-white' }[tone];
  return <span className={`inline-flex items-center rounded-[3px] px-2 py-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.06em] ${t}`}>{children}</span>;
}

export const statusTone = (s: string) => (s === 'NEW' ? 'amber' : s === 'IN_PROGRESS' ? 'ink' : s === 'CLOSED' ? 'green' : 'red') as 'amber' | 'ink' | 'green' | 'red';

export function PageTitle({ title, children, sub }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-[2rem] leading-tight tracking-[-0.035em]">{title}</h1>
        {sub && <p className="mt-1 text-slate">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export const card = 'rounded-sm bg-card ring-1 ring-rule';
