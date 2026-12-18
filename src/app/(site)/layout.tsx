import { Suspense } from 'react';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { Cursor } from '@/components/motion/Cursor';
import { NavProgress } from '@/components/motion/NavProgress';
import { RfqProvider } from '@/components/site/RfqProvider';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { JsonLd, organizationLd } from '@/components/site/JsonLd';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <RfqProvider>
        <Suspense fallback={null}><NavProgress /></Suspense>
        <Cursor />
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <JsonLd data={organizationLd()} />
      </RfqProvider>
    </MotionProvider>
  );
}
