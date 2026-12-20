import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { getSession } from '@/lib/auth';
import { AdminUsers } from '@/components/AdminUsers';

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
    </div>
  );
}
