'use client';

import { ActionForm, Notice, Submit } from '@/components/admin/ui';
import { loginAction } from '../actions';

export function LoginForm({ next }: { next?: string }) {
  return (
    <ActionForm action={loginAction} className="mt-8 grid gap-5">
      {(state) => (
        <>
          <input type="hidden" name="next" value={next ?? ''} />
          <div>
            <label htmlFor="email" className="field-label">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required className="field" />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
          </div>
          <Notice state={state} />
          <Submit className="w-full">Sign in</Submit>
        </>
      )}
    </ActionForm>
  );
}
