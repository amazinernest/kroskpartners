import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

type Variant = 'ink' | 'signal' | 'light' | 'ghost-dark';
type Common = { variant?: Variant; size?: 'md' | 'sm'; icon?: ReactNode; children: string; className?: string; magnetic?: boolean };

const cls = (v: Variant, s: 'md' | 'sm', extra = '') => `btn btn-${v} ${s === 'sm' ? 'btn-sm' : ''} ${extra}`;

function Inner({ children, icon }: { children: string; icon?: ReactNode }) {
  return (
    <>
      <span className="btn-icon" aria-hidden="true">{icon ?? <ArrowUpRight size={16} strokeWidth={1.8} />}</span>
      <span className="btn-label">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </>
  );
}

export function ButtonLink({ href, variant = 'ink', size = 'md', icon, children, className, magnetic, ...rest }: Common & Omit<ComponentProps<typeof Link>, 'children'>) {
  const external = typeof href === 'string' && /^(https?:|mailto:|tel:)/.test(href);
  const props = { className: cls(variant, size, className), 'data-magnetic': magnetic ? '' : undefined, ...rest };
  if (external) {
    return (
      <a href={href as string} {...(props as ComponentProps<'a'>)} {...(String(href).startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        <Inner icon={icon}>{children}</Inner>
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}

export function Button({ variant = 'ink', size = 'md', icon, children, className, magnetic, type = 'button', ...rest }: Common & Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <button type={type} className={cls(variant, size, className)} data-magnetic={magnetic ? '' : undefined} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
