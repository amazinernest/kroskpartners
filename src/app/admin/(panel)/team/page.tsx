import Image from 'next/image';
import Link from 'next/link';
import { asc } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { Badge, PageTitle, card } from '@/components/admin/fields';
import { mediaUrl } from '@/lib/media';

export const metadata = { title: 'Team' };

export default async function Team({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const rows = await db.select().from(schema.teamMembers).orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
  return (
    <>
      <PageTitle title="Team" sub="Profiles shown on /team, /about and the homepage.">
        <Link href="/admin/team/new" className="inline-flex min-h-11 items-center rounded-sm bg-ink px-5 text-sm text-white">Add member</Link>
      </PageTitle>
      {(sp.saved || sp.deleted) && <p className="mb-4 rounded-sm bg-[#e6f4ea] px-4 py-3 text-sm text-emerald" role="status">{sp.saved ? 'Saved.' : 'Removed.'}</p>}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((m) => (
          <li key={m.id}>
            <Link href={`/admin/team/${m.id}`} className={`${card} flex items-center gap-4 p-3 hover:shadow-card`}>
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-sm bg-[#dde1e8]">{m.photo && <Image src={mediaUrl(m.photo)} alt="" fill sizes="56px" className="object-cover object-top" />}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{m.name}</span><span className="block truncate text-sm text-slate">{m.role}</span></span>
              <span className="flex flex-col items-end gap-1"><Badge>{m.group}</Badge>{!m.visible && <Badge tone="amber">hidden</Badge>}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
