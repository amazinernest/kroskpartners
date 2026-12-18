'use client';

import { ActionForm, Notice, Submit } from './ui';
import { AField, ASelect } from './fields';
import type { ActionState } from '@/app/admin/actions';

export function CreateUserForm({ action }: { action: (s: ActionState, fd: FormData) => Promise<ActionState> }) {
  return (
    <ActionForm action={action} resetOnOk className="grid gap-4 md:grid-cols-[1fr_1fr_10rem_1fr_auto] md:items-end">
      {(state) => (
        <>
          <AField name="name" label="Name" required />
          <AField name="email" type="email" label="Email" required />
          <ASelect name="role" label="Role" options={[{ v: 'EDITOR', l: 'Editor' }, { v: 'ADMIN', l: 'Admin' }]} />
          <AField name="password" type="text" label="Temporary password" minLength={12} required autoComplete="off" />
          <Submit>Create</Submit>
          <div className="md:col-span-5"><Notice state={state} /></div>
        </>
      )}
    </ActionForm>
  );
}

export function PasswordForm({ action }: { action: (s: ActionState, fd: FormData) => Promise<ActionState> }) {
  return (
    <ActionForm action={action} resetOnOk className="grid max-w-md gap-5">
      {(state) => (
        <>
          <AField name="current" type="password" label="Current password" autoComplete="current-password" required />
          <AField name="next" type="password" label="New password" autoComplete="new-password" minLength={12} required hint="At least 12 characters. A short phrase works well." />
          <AField name="confirm" type="password" label="Confirm new password" autoComplete="new-password" required />
          <Notice state={state} />
          <div><Submit>Update password</Submit></div>
        </>
      )}
    </ActionForm>
  );
}
