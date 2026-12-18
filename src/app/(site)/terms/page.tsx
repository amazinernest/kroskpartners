import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/LegalPage';
import { SITE } from '@/lib/content/site';

export const metadata: Metadata = { title: 'Terms of use', description: 'Terms governing use of the Krosk Partners Limited website, including indicative market levels and the yield calculator.', alternates: { canonical: '/terms' } };

export default function TermsPage() {
  return (
    <LegalPage
      tag="Terms"
      path="/terms"
      title="Terms of use"
      updated="18 December 2026"
      sections={[
        { h: 'About these terms', body: <p>These terms apply to your use of this website, operated by {SITE.name}. By using the site you accept them. If you do not agree, please do not use the site.</p> },
        { h: 'Information only', body: <p>Content on this website is provided for general information for institutional market participants. It is not an offer, solicitation or recommendation to buy or sell any security, and it is not investment, legal, tax or accounting advice.</p> },
        { h: 'Indicative levels', body: <p>Market levels displayed on the website are indicative, updated by the desk from time to time, and may not reflect current market conditions. They are not quotes and are not an offer to deal. Executable prices are only available directly from our brokers.</p> },
        { h: 'Calculator', body: <p>The yield and settlement calculator applies standard market conventions to the inputs you provide. Results are simulations for illustration only; final consideration and settlement amounts are confirmed on trade affirmation.</p> },
        { h: 'Requests for quote', body: <p>Submitting a request for quote through the website does not create a binding order or trade. A trade exists only once it has been agreed with a broker and affirmed in accordance with applicable FMDQ rules.</p> },
        { h: 'Insights and commentary', body: <p>Articles reflect the views of their authors at the date of publication and may change without notice.</p> },
        { h: 'Intellectual property', body: <p>The website design, text, graphics and logos are owned by or licensed to {SITE.name}. You may view and print pages for your own reference but may not reproduce them commercially without written permission.</p> },
        { h: 'Liability', body: <p>To the fullest extent permitted by law, {SITE.name} is not liable for any loss arising from reliance on information on this website or from its unavailability.</p> },
        { h: 'Governing law', body: <p>These terms are governed by the laws of the Federal Republic of Nigeria, and the courts of Lagos State have jurisdiction over any dispute.</p> },
        { h: 'Contact', body: <p>Questions about these terms: <a href={SITE.emailHref}>{SITE.email}</a>.</p> },
      ]}
    />
  );
}
