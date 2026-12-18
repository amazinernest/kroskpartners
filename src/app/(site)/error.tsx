'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { SITE } from '@/lib/content/site';

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <section className="flex min-h-[80svh] items-end bg-paper" data-header-theme="light">
      <div className="container-x pb-20 pt-[calc(var(--header-h)+5rem)]">
        <span className="tag tag-dot tag-light-dot">Something went wrong</span>
        <h1 className="mt-6 max-w-[18ch] text-h1">We couldn’t load this page.</h1>
        <p className="mt-6 max-w-xl text-lead text-slate">This is on our side. Please try again — and if you need the desk urgently, call {SITE.phone}.</p>
        {error.digest && <p className="num mt-4 text-xs text-slate">Reference: {error.digest}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href={SITE.phoneHref} variant="light">{`Call ${SITE.phone}`}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
