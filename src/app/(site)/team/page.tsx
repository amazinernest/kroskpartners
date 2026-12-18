import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { TeamGrid } from '@/components/team/TeamGrid';
import { getTeam } from '@/lib/queries';
import { SITE } from '@/lib/content/site';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Our team',
  description: 'Meet the executives, brokers and governance team at Krosk Partners Limited, the FMDQ Associate Member Inter-Dealer Broker in Lagos.',
  alternates: { canonical: '/team' },
};

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <>
      <PageHero
        tag="Our team"
        crumbs={[{ name: 'Team', path: '/team' }]}
        title={<>The people who <span className="serif-accent text-emerald">work your order.</span></>}
        intro={<p>Executives, brokers and the operations and compliance specialists behind every affirmed trade — all on one floor in Lekki.</p>}
      />
      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" aria-label="Team members" data-header-theme="light">
        <div className="container-x">
          <TeamGrid members={team} />
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': team.map((m) => ({ '@type': 'Person', name: m.name, jobTitle: m.role, worksFor: { '@type': 'Organization', name: SITE.name } })),
          }).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
