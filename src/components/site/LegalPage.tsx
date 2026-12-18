import { PageHero } from './PageHero';

export function LegalPage({ tag, title, path, updated, sections }: { tag: string; title: string; path: string; updated: string; sections: { h: string; body: React.ReactNode }[] }) {
  return (
    <>
      <PageHero tag={tag} crumbs={[{ name: tag, path }]} title={title} intro={<p>Last updated {updated}.</p>} />
      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" data-header-theme="light">
        <div className="container-x grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:h-fit">
            <p className="kicker">On this page</p>
            <ol className="mt-4 grid gap-2 text-sm text-slate">
              {sections.map((s, i) => <li key={s.h}><a className="link-u hover:text-ink" href={`#s${i + 1}`}>{i + 1}. {s.h}</a></li>)}
            </ol>
          </nav>
          <div className="max-w-3xl">
            {sections.map((s, i) => (
              <section key={s.h} id={`s${i + 1}`} className="scroll-mt-28 border-t border-rule py-10 first:border-0 first:pt-0">
                <h2 className="text-[1.6rem] tracking-[-0.03em]">{i + 1}. {s.h}</h2>
                <div className="mt-4 grid gap-4 text-[1.03rem] leading-relaxed text-slate [&_a]:text-ink [&_a]:underline [&_li]:ml-5 [&_li]:list-disc">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
