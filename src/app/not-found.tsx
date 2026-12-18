import type { Metadata } from 'next';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { RfqProvider } from '@/components/site/RfqProvider';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { NotFoundContent } from '@/components/site/NotFoundContent';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

// Unmatched URLs render outside the (site) layout, so the site chrome is composed here too.
export default function RootNotFound() {
  return (
    <MotionProvider>
      <RfqProvider>
        <Header />
        <main id="main"><NotFoundContent /></main>
        <Footer />
      </RfqProvider>
    </MotionProvider>
  );
}
