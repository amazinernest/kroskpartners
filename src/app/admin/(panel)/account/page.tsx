import { requireUser } from '@/lib/auth';
import { PageTitle, card } from '@/components/admin/fields';
import { PasswordForm } from '@/components/admin/UserForms';
import { changePasswordAction } from '../../actions';

export const metadata = { title: 'Account' };

export default async function Account() {
  const me = await requireUser();
  return (
    <>
      <PageTitle title="Your account" sub={`${me.name} · ${me.email}`} />
      <section className={`${card} p-6`}><h2 className="mb-5 font-medium">Change password</h2><PasswordForm action={changePasswordAction} /></section>
    </>
  );
}
