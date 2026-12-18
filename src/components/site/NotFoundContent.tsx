import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { DESKS } from '@/lib/content/desks';

export function NotFoundContent() {
  return (
    <section className="on-dark relative flex min-h-[100svh] items-end overflow-hidden bg-ink" data-header-theme="dark">
      <div aria-hidden="true" className="pointer-events-none absolute -right-[5vw] top-[12vh] select-none text-[clamp(12rem,42vw,40rem)] font-medium leading-[0.8] tracking-[-0.08em] text-white/[0.04]">404</div>
      <div className="container-x relative pb-16 pt-[calc(var(--header-h)+5rem)]">
        <span className="tag tag-dark tag-dot">Error 404</span>
        <h1 className="title-in mt-6 max-w-[16ch] text-h1 text-white">This page has <span className="serif-accent text-signal">matured.</span></h1>
        <p className="mt-6 max-w-lg text-lead text-mist">The link may be out of date, or the page has moved. Here are some places to pick up from.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="signal">Back to home</ButtonLink>
          <ButtonLink href="/contact" variant="ghost-dark">Contact the desk</ButtonLink>
        </div>
        <ul className="mt-16 grid gap-px overflow-hidden rounded-sm bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {DESKS.map((d) => (
            <li key={d.slug}><Link href={`/services/${d.slug}`} className="block bg-ink p-5 transition-colors hover:bg-ink-2"><span className="num text-xs text-signal">{d.number}</span><span className="mt-2 block text-white">{d.title}</span></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
