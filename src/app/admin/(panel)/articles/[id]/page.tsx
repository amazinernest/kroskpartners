import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { db, schema } from '@/lib/db';
import { PageTitle } from '@/components/admin/fields';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { Confirm } from '@/components/admin/ui';
import { deleteArticleAction, saveArticleAction } from '../../../actions';

export const metadata = { title: 'Edit article' };

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === 'new';
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const a = isNew ? null : await db.query.articles.findFirst({ where: eq(schema.articles.id, id) });
  if (!isNew && !a) notFound();
  const cats = (await db.selectDistinct({ c: schema.articles.category }).from(schema.articles)).map((r) => r.c);
  return (
    <>
      <Link href="/admin/articles" className="mb-6 inline-flex items-center gap-2 text-sm text-slate hover:text-ink"><ArrowLeft size={15} /> All articles</Link>
      <PageTitle title={isNew ? 'New article' : 'Edit article'} sub={a ? `/insights/${a.slug}` : undefined}>
        {a?.status === 'PUBLISHED' && <Link href={`/insights/${a.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-card px-4 text-sm ring-1 ring-rule"><ExternalLink size={15} /> View live</Link>}
        {a && <Confirm action={deleteArticleAction.bind(null, a.id)} label="Delete" message={`Delete “${a.title}”? This cannot be undone.`} />}
      </PageTitle>
      {saved && <p className="mb-4 rounded-sm bg-[#e6f4ea] px-4 py-3 text-sm text-emerald" role="status">Saved. Public pages have been refreshed.</p>}
      <ArticleForm action={saveArticleAction.bind(null, a?.id ?? null)} a={a} categories={cats} />
    </>
  );
}
