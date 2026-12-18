'use client';

import Image from 'next/image';
import { ActionForm, Notice, Submit } from './ui';
import { AField, ASelect, ATextarea } from './fields';
import type { ActionState } from '@/app/admin/actions';
import type { TeamMember } from '@/lib/db/schema';
import { mediaUrl } from '@/lib/media';

export function MemberForm({ action, m }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; m?: TeamMember | null }) {
  return (
    <ActionForm action={action} encType className="grid max-w-4xl gap-6 rounded-sm bg-card p-6 ring-1 ring-rule md:grid-cols-[14rem_1fr]">
      {(state) => {
        const f = state?.fields ?? {};
        return (
          <>
            <div className="grid content-start gap-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#dde1e8]">
                {m?.photo && <Image src={mediaUrl(m.photo)} alt="" fill sizes="224px" className="object-cover object-top" />}
              </div>
              <label className="field-label !mb-0" htmlFor="photo">Portrait</label>
              <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-ink file:px-3 file:py-2 file:text-white" />
              <p className="text-xs text-slate">Portrait (4:5), plain background works best.</p>
              {f.photo && <p className="field-error">{f.photo}</p>}
            </div>
            <div className="grid content-start gap-5">
              <AField name="name" label="Full name" defaultValue={m?.name} required error={f.name} />
              <AField name="role" label="Role" defaultValue={m?.role} required error={f.role} />
              <div className="grid gap-5 sm:grid-cols-2">
                <ASelect name="group" label="Group" defaultValue={m?.group ?? 'Brokers'} options={['Executive', 'Brokers', 'Governance']} />
                <AField name="sortOrder" type="number" min={0} label="Display order" defaultValue={m?.sortOrder ?? 50} />
              </div>
              <ATextarea name="bio" label="Bio" rows={5} defaultValue={m?.bio} required error={f.bio} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="visible" defaultChecked={m?.visible ?? true} /> Show on the website</label>
              <Notice state={state} />
              <div><Submit>{m ? 'Save changes' : 'Add team member'}</Submit></div>
            </div>
          </>
        );
      }}
    </ActionForm>
  );
}
