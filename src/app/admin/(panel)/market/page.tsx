import { asc, max } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { PageTitle, card } from '@/components/admin/fields';
import { QuoteRow } from '@/components/admin/QuoteEditor';
import { Submit } from '@/components/admin/ui';
import { deleteQuoteAction, saveQuoteAction, touchQuotesAction } from '../../actions';
import { formatDateTime } from '@/lib/format';

export const metadata = { title: 'Market levels' };

export default async function Market() {
  const [rows, [{ at }]] = await Promise.all([
    db.select().from(schema.marketQuotes).orderBy(asc(schema.marketQuotes.sortOrder)),
    db.select({ at: max(schema.marketQuotes.updatedAt) }).from(schema.marketQuotes),
  ]);
  return (
    <>
      <PageTitle title="Indicative market levels" sub={`Shown in the homepage ticker. Last change ${at ? formatDateTime(at) : 'never'}.`}>
        <form action={touchQuotesAction}><Submit variant="light">Re-confirm all as of now</Submit></form>
      </PageTitle>
      <p className="mb-6 max-w-3xl text-sm text-slate">These are labelled on the site as indicative and “not an offer to deal”. The “Updated” date shown publicly is the most recent change here, so re-confirm levels when you review them even if nothing moved.</p>
      <section className={`${card} mb-6`} aria-label="Add a level">
        <h2 className="border-b border-rule px-4 py-3 text-sm font-medium">Add a level</h2>
        <QuoteRow action={saveQuoteAction.bind(null, null)} />
      </section>
      <section className={card} aria-label="Current levels">
        <h2 className="border-b border-rule px-4 py-3 text-sm font-medium">Current levels ({rows.length})</h2>
        {rows.map((q) => <QuoteRow key={q.id} q={q} action={saveQuoteAction.bind(null, q.id)} onDelete={deleteQuoteAction.bind(null, q.id)} />)}
      </section>
    </>
  );
}
