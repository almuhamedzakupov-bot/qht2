import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { getSession } from '@/lib/auth';
import { AdminUsers } from '@/components/AdminUsers';
import { users } from '@/lib/users';
import type { Key } from '@/i18n/dictionaries';
import { setApproval } from './actions';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const s = await getSession();
  if (!s) redirect(`/${params.lang}/signin`);
  if (s.role !== 'admin') return <p className="text-amber-300">{t('auth_forbidden')}</p>;
  return (
    <div>
      <h1 className="mb-5 text-3xl font-bold">{t('admin_title')}</h1>
      <AdminUsers />
      <h2 className="mb-2 mt-8 text-xl font-bold">{t('admin_users')}</h2>
      {(await users.list()).length === 0 ? <p className="text-mist">—</p> : (
        <div className="overflow-x-auto"><table className="w-full text-sm"><tbody>
          {(await users.list()).map((u) => (
            <tr key={u.id} className="border-b border-line">
              <td className="py-2 pr-3">{u.name}<div className="text-xs text-mist">{u.email}</div></td>
              <td className="pr-3">{t(`role_${u.role}` as Key)}</td>
              <td className="pr-3">{u.role === 'admin' || u.approved ? '✔' : <span className="text-amber-300">{t('admin_pending')}</span>}</td>
              <td>{u.role !== 'admin' && (
                <form action={setApproval}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="approve" value={u.approved ? '0' : '1'} />
                  <button className="rounded-lg border border-line px-3 py-1">{t(u.approved ? 'admin_revoke' : 'admin_approve')}</button></form>)}</td>
            </tr>))}
        </tbody></table></div>
      )}
    </div>
  );
}
