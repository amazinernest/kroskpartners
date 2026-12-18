'use client';

import Image from 'next/image';
import { ActionForm, Notice, Submit } from './ui';
import { AField, ASelect, ATextarea } from './fields';
import type { ActionState } from '@/app/admin/actions';
import type { Article } from '@/lib/db/schema';
import { mediaUrl } from '@/lib/media';

const iso = (d?: Date | null) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

export function ArticleForm({ action, a, categories }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; a?: Article | null; categories: string[] }) {
  return (
    <ActionForm action={action} encType className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      {(state) => {
        const f = state?.fields ?? {};
        return (
          <>
            <div className="grid content-start gap-5 rounded-sm bg-card p-6 ring-1 ring-rule">
              <AField name="title" label="Title" defaultValue={a?.title} required error={f.title} />
              <AField name="slug" label="URL slug" defaultValue={a?.slug} error={f.slug} hint="Leave blank to generate from the title. Changing it changes the article’s web address." />
              <ATextarea name="excerpt" label="Summary" rows={3} defaultValue={a?.excerpt} required error={f.excerpt} hint="Shown on cards and in search results (max 400 characters)." />
              <ATextarea name="pullQuote" label="Pull quote (optional)" rows={2} defaultValue={a?.pullQuote ?? ''} error={f.pullQuote} />
              <ATextarea name="body" label="Article body" rows={18} defaultValue={a?.body} required error={f.body} className="[&_textarea]:font-mono [&_textarea]:text-sm"
                hint="Leave a blank line between paragraphs. Start a line with “## ” for a subheading or “> ” for a quote." />
            </div>
            <div className="grid content-start gap-5">
              <div className="grid gap-5 rounded-sm bg-card p-6 ring-1 ring-rule">
                <ASelect name="status" label="Status" defaultValue={a?.status ?? 'DRAFT'} options={[{ v: 'DRAFT', l: 'Draft (not public)' }, { v: 'PUBLISHED', l: 'Published' }]} />
                <AField name="publishedAt" type="datetime-local" label="Publish date" defaultValue={iso(a?.publishedAt)} hint="Leave blank to use the moment you publish. A future date schedules it." />
                <Notice state={state} />
                <Submit>{a ? 'Save changes' : 'Create article'}</Submit>
              </div>
              <div className="grid gap-5 rounded-sm bg-card p-6 ring-1 ring-rule">
                <AField name="category" label="Category" list="cats" defaultValue={a?.category} required error={f.category} />
                <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
                <AField name="deskTag" label="Desk tag" defaultValue={a?.deskTag ?? ''} hint="Used to show the article on related desk pages." />
                <AField name="authorName" label="Author" defaultValue={a?.authorName ?? 'Krosk Partners Desk'} required error={f.authorName} />
                <AField name="authorRole" label="Author role" defaultValue={a?.authorRole ?? ''} />
              </div>
              <div className="grid gap-4 rounded-sm bg-card p-6 ring-1 ring-rule">
                <p className="field-label !mb-0">Cover image</p>
                {a?.coverImage && (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-ink">
                    <Image src={mediaUrl(a.coverImage)} alt="" fill sizes="400px" className="object-cover" />
                  </div>
                )}
                <input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-ink file:px-3 file:py-2 file:text-white" aria-describedby="cover-hint" />
                <p id="cover-hint" className="text-xs text-slate">JPEG, PNG, WebP or AVIF up to 8 MB. Converted to WebP automatically. Best at 1800×1125.</p>
                {f.cover && <p className="field-error">{f.cover}</p>}
                {a?.coverImage && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeCover" /> Remove current cover</label>}
                <AField name="coverAlt" label="Image description (alt text)" defaultValue={a?.coverAlt ?? ''} hint="Describe the image for screen-reader users." />
              </div>
            </div>
          </>
        );
      }}
    </ActionForm>
  );
}
