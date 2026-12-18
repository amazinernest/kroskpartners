import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { FaqList } from '@/components/faq/FaqList';
import { JsonLd } from '@/components/site/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { FAQ } from '@/lib/content/faq';

export const metadata: Metadata = {
  title: 'Frequently asked questions',
  description: 'How inter-dealer broking works, who can trade through Krosk Partners, minimum lot sizes, settlement, desk hours and counterparty onboarding.',
  alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        tag="FAQ"
        crumbs={[{ name: 'FAQ', path: '/faq' }]}
        title={<>Questions, <span className="serif-accent text-emerald">answered plainly.</span></>}
        intro={<p>How inter-dealer broking works, who we trade with and what it takes to become a counterparty.</p>}
      />
      <section className="bg-paper pb-[clamp(5rem,11vw,10rem)]" data-header-theme="light">
        <div className="container-x">
          <FaqList groups={FAQ} />
          <div className="mt-20 flex flex-col gap-6 rounded-sm bg-card p-8 ring-1 ring-rule md:flex-row md:items-center md:justify-between md:p-10" data-reveal>
            <div>
              <h2 className="text-h3">Still have a question?</h2>
              <p className="mt-2 text-slate">The desk is happy to talk through how we can work together.</p>
            </div>
            <ButtonLink href="/contact" variant="ink">Contact the desk</ButtonLink>
          </div>
        </div>
      </section>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.flatMap((g) => g.items).map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
      }} />
    </>
  );
}
