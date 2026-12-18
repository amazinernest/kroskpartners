import type { Metadata } from 'next';
import { LegalPage } from '@/components/site/LegalPage';
import { SITE } from '@/lib/content/site';

export const metadata: Metadata = { title: 'Privacy notice', description: 'How Krosk Partners Limited collects, uses and protects personal data submitted through this website.', alternates: { canonical: '/privacy' } };

export default function PrivacyPage() {
  return (
    <LegalPage
      tag="Privacy"
      path="/privacy"
      title="Privacy notice"
      updated="18 December 2026"
      sections={[
        { h: 'Who we are', body: <p>{SITE.name} (“Krosk Partners”, “we”) of {SITE.address.line1}, {SITE.address.line2}, {SITE.address.city}, {SITE.address.country} is responsible for personal data collected through this website. We process it in line with the Nigeria Data Protection Act 2023 and related regulations.</p> },
        { h: 'What we collect', body: <><p>We only collect what you choose to send us through the contact form and the request-for-quote form:</p><ul><li>your name, institution and organisation type;</li><li>work email address and telephone number or Bloomberg ID;</li><li>the desk, request type, size and message you provide.</li></ul><p>With each submission we also store the page it was sent from and a one-way hashed version of your IP address, used only to prevent abuse.</p></> },
        { h: 'Why we use it', body: <><p>We use these details to respond to your enquiry or request for quote, to carry out counterparty onboarding where you ask us to, and to keep a record of requests received by the desk. Our lawful bases are your consent (given when you submit a form) and our legitimate interest in operating a regulated brokerage business.</p><p>We do not sell your data or use it for advertising.</p></> },
        { h: 'Cookies', body: <p>The public website does not use advertising or analytics cookies. A strictly necessary session cookie is set only when authorised staff sign in to the administration area. Your browser may store small preferences locally; these never leave your device.</p> },
        { h: 'Sharing', body: <p>Enquiries are visible only to authorised Krosk Partners staff. We use service providers to host the website and database and to deliver email notifications; they process data on our instructions. We may disclose information where required by law or by our regulators.</p> },
        { h: 'How long we keep it', body: <p>We keep enquiry records for as long as needed to respond and for any period required by applicable law and regulatory record-keeping obligations, after which they are deleted.</p> },
        { h: 'Your rights', body: <p>You may ask to access, correct or delete your personal data, object to or restrict its processing, or withdraw consent at any time. Email <a href={SITE.emailHref}>{SITE.email}</a>. You may also complain to the Nigeria Data Protection Commission.</p> },
        { h: 'Security', body: <p>Data is transmitted over encrypted connections, stored in access-controlled systems and available only to staff who need it. No method of transmission is completely secure, so please do not send account numbers or passwords through the website forms.</p> },
        { h: 'Changes', body: <p>We may update this notice. The date at the top shows when it last changed.</p> },
      ]}
    />
  );
}
