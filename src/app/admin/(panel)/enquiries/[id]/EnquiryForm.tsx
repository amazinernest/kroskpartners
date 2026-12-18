'use client';

import { ActionForm, Notice, Submit } from '@/components/admin/ui';
import { ASelect, ATextarea } from '@/components/admin/fields';
import type { ActionState } from '../../../actions';

export function EnquiryForm({ action, status, notes }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; status: string; notes: string }) {
  return (
    <ActionForm action={action} className="mt-5 grid gap-5">
      {(state) => (
        <>
          <ASelect name="status" label="Status" defaultValue={status} options={[{ v: 'NEW', l: 'New' }, { v: 'IN_PROGRESS', l: 'In progress' }, { v: 'CLOSED', l: 'Closed' }, { v: 'SPAM', l: 'Spam' }]} />
          <ATextarea name="internalNotes" label="Internal notes" rows={6} defaultValue={notes} hint="Visible to staff only." />
          <Notice state={state} />
          <Submit>Save</Submit>
        </>
      )}
    </ActionForm>
  );
}
