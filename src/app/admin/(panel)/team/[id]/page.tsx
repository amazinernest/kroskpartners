import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { PageTitle } from '@/components/admin/fields';
import { MemberForm } from '@/components/admin/MemberForm';
import { Confirm } from '@/components/admin/ui';
import { deleteMemberAction, saveMemberAction } from '../../../actions';

export const metadata = { title: 'Team member' };

export default async function EditMember({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === 'new';
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const m = isNew ? null : await db.query.teamMembers.findFirst({ where: eq(schema.teamMembers.id, id) });
  if (!isNew && !m) notFound();
  return (
    <>
      <Link href="/admin/team" className="mb-6 inline-flex items-center gap-2 text-sm text-slate hover:text-ink"><ArrowLeft size={15} /> Team</Link>
      <PageTitle title={m ? m.name : 'Add team member'}>{m && <Confirm action={deleteMemberAction.bind(null, m.id)} label="Remove" message={`Remove ${m.name} from the website?`} />}</PageTitle>
      <MemberForm action={saveMemberAction.bind(null, m?.id ?? null)} m={m} />
    </>
  );
}
