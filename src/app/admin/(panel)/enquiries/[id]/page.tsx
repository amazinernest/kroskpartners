import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Badge, PageTitle, card, statusTone } from '@/components/admin/fields';
import { formatDateTime } from '@/lib/format';
import { deleteEnquiryAction, updateEnquiryAction } from '../../../actions';
import { EnquiryForm } from './EnquiryForm';
import { Confirm } from '@/components/admin/ui';

export const metadata = { title: 'Enquiry' };

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const e = await db.query.enquiries.findFirst({ where: eq(schema.enquiries.id, id) });
  if (!e) notFound();
  const rows: [string, React.ReactNode][] = [
    ['Reference', <span key="r" className="num">{e.reference}</span>],
    ['Received', formatDateTime(e.createdAt)],
    ['Type', e.kind === 'RFQ' ? 'Request for quote' : 'Contact enquiry'],
    ['Institution', e.institution],
    ['Name', e.name],
    ['Email', e.email ? <a key="e" className="underline" href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: ${e.reference}`)}`}>{e.email}</a> : 'Not given'],
    ['Phone / Bloomberg', e.phone.match(/^[+\d\s()-]+$/) ? <a key="p" className="underline" href={`tel:${e.phone.replace(/[^\d+]/g, '')}`}>{e.phone}</a> : e.phone],
    ['Organisation type', e.category],
    ['Desk / topic', e.desk],
    ['Request', e.mandate ?? 'Not given'],
    ['Size', e.notional ?? 'Not given'],
    ['Submitted from', e.sourcePath ?? 'Not given'],
    ['Email alert sent', e.emailNotified ? 'Yes' : 'No'],
  ];
  return (
    <>
      <Link href="/admin/enquiries" className="mb-6 inline-flex items-center gap-2 text-sm text-slate hover:text-ink"><ArrowLeft size={15} /> All enquiries</Link>
      <PageTitle title={e.institution} sub={`${e.name} · ${e.desk}`}><Badge tone={statusTone(e.status)}>{e.status.replace('_', ' ')}</Badge></PageTitle>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className={`${card} p-6`}>
          <dl className="divide-y divide-rule">
            {rows.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"><dt className="text-sm text-slate">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {e.message && (<div className="mt-6"><h2 className="text-sm text-slate">Message</h2><p className="mt-2 whitespace-pre-wrap rounded-sm bg-paper p-4">{e.message}</p></div>)}
        </section>
        <section className={`${card} h-fit p-6`}>
          <h2 className="text-lg tracking-[-0.02em]">Handling</h2>
          <EnquiryForm action={updateEnquiryAction.bind(null, e.id)} status={e.status} notes={e.internalNotes ?? ''} />
          {me.role === 'ADMIN' && (
            <div className="mt-6 border-t border-rule pt-6">
              <Confirm action={deleteEnquiryAction.bind(null, e.id)} label="Delete enquiry" message="Permanently delete this enquiry? This cannot be undone." />
              <p className="mt-2 text-xs text-slate">Use for data-subject deletion requests. Prefer “Closed” or “Spam” otherwise.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
