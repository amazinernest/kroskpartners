import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { JsonLd, breadcrumbLd } from './JsonLd';

type Props = {
  tag: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  crumbs: { name: string; path: string }[];
  dark?: boolean;
  aside?: React.ReactNode;
  children?: React.ReactNode;
};

/** Interior page header: breadcrumb, tag, oversized title and an optional aside. */
export function PageHero({ tag, title, intro, crumbs, dark, aside, children }: Props) {
  const all = [{ name: 'Home', path: '/' }, ...crumbs];
  return (
    <section className={`relative overflow-hidden ${dark ? 'on-dark bg-ink' : 'bg-paper'}`} data-header-theme={dark ? 'dark' : 'light'}>
      <div className="container-x pb-14 pt-[calc(var(--header-h)+3.5rem)] md:pb-20 md:pt-[calc(var(--header-h)+5rem)]">
        <nav aria-label="Breadcrumb">
          <ol className={`flex flex-wrap items-center gap-1.5 text-[0.8125rem] ${dark ? 'text-mist' : 'text-slate'}`}>
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1.5">
                {i < all.length - 1 ? <Link href={c.path} className="link-u inline-block py-2 hover:text-current">{c.name}</Link> : <span aria-current="page" className={dark ? 'text-white' : 'text-ink'}>{c.name}</span>}
                {i < all.length - 1 && <ChevronRight size={13} aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </nav>
        <div className={`mt-10 grid gap-10 ${aside ? 'lg:grid-cols-[1.4fr_1fr] lg:items-end' : ''}`}>
          <div>
            <span className={`tag hero-fade ${dark ? 'tag-dark tag-dot' : 'tag-dot tag-light-dot'}`} style={{ ['--d' as string]: '0.05s' }}>{tag}</span>
            <h1 className={`title-in mt-6 max-w-[18ch] text-h1 ${dark ? 'text-white' : ''}`}>{title}</h1>
            {intro && <div className={`hero-fade mt-7 max-w-2xl text-lead ${dark ? 'text-[#c9d1dc]' : 'text-slate'}`} style={{ ['--d' as string]: '0.25s' }}>{intro}</div>}
          </div>
          {aside && <div className="hero-fade" style={{ ['--d' as string]: '0.35s' }}>{aside}</div>}
        </div>
        {children}
      </div>
      <JsonLd data={breadcrumbLd(all)} />
    </section>
  );
}
