import { count, eq } from 'drizzle-orm';
import { requireUser } from '@/lib/auth';
import { db, schema } from '@/lib/db';
import { Sidebar } from '@/components/admin/Sidebar';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [{ n }] = await db.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.status, 'NEW'));
  return (
    <div className="lg:flex">
      <Sidebar user={user} newCount={n} />
      <main id="main" className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-12">{children}</main>
    </div>
  );
}
