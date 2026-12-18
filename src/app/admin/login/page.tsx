import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { LoginForm } from './LoginForm';
import { Logo } from '@/components/ui/Logo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSessionUser()) redirect('/admin');
  const { next } = await searchParams;
  return (
    <main id="main" className="grid min-h-screen lg:grid-cols-2">
      <div className="on-dark relative hidden overflow-hidden bg-ink p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo tone="light" />
        <div>
          <p className="max-w-md text-[2.6rem] leading-[1.05] tracking-[-0.04em] text-white">Website administration</p>
          <p className="mt-4 max-w-sm text-mist">Enquiries, insights, indicative levels and team profiles for kroskpartners.com.</p>
        </div>
        <p className="text-xs text-mist">Authorised Krosk Partners staff only. Sign-ins are logged.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-8 text-[2rem] tracking-[-0.035em] lg:mt-0">Sign in</h1>
          <p className="mt-1 text-slate">Use your staff account.</p>
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
