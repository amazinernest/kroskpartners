import { asc } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { PageTitle, card } from '@/components/admin/fields';
import { CreateUserForm } from '@/components/admin/UserForms';
import { Submit } from '@/components/admin/ui';
import { createUserAction, updateUserAction } from '../../actions';
import { formatDateTime } from '@/lib/format';

export const metadata = { title: 'Users' };

export default async function Users({ searchParams }: { searchParams: Promise<{ self?: string }> }) {
  const me = await requireUser('ADMIN');
  const { self } = await searchParams;
  const users = await db.select().from(schema.users).orderBy(asc(schema.users.name));
  return (
    <>
      <PageTitle title="Users" sub="Admins manage everything including users. Editors manage enquiries, insights, levels and team." />
      {self && <p className="mb-4 rounded-sm bg-[#fbe9e4] px-4 py-3 text-sm text-down">You can’t remove your own admin access or deactivate yourself.</p>}
      <section className={`${card} mb-6 p-6`}><h2 className="mb-4 font-medium">Add a user</h2><CreateUserForm action={createUserAction} /></section>
      <section className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="border-b border-rule text-slate"><tr><th className="p-4 font-normal">User</th><th className="p-4 font-normal">Last sign-in</th><th className="p-4 font-normal">Access</th></tr></thead>
          <tbody className="divide-y divide-rule">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-4"><span className="font-medium">{u.name}</span>{u.id === me.id && <span className="ml-2 text-xs text-slate">(you)</span>}<span className="block text-xs text-slate">{u.email}</span></td>
                <td className="p-4 text-slate">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}</td>
                <td className="p-4">
                  <form action={updateUserAction.bind(null, u.id)} className="flex flex-wrap items-center gap-3">
                    <label className="sr-only" htmlFor={`r-${u.id}`}>Role</label>
                    <select id={`r-${u.id}`} name="role" defaultValue={u.role} className="field !min-h-10 !w-auto"><option value="EDITOR">Editor</option><option value="ADMIN">Admin</option></select>
                    <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={u.active} /> Active</label>
                    <Submit variant="light">Update</Submit>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
