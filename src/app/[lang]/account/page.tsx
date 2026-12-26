import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import type { Key } from '@/i18n/dictionaries';
import { getT } from '@/i18n/server';
import { canWrite, getSession } from '@/lib/auth';
import { repo } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function AccountPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const s = await getSession();
  if (!s) redirect(`/${params.lang}/signin`);
  const mine = s.role === 'player' ? await repo.findByOwner(s.id) : null;
  const pending = !s.approved;
  const link = 'inline-block rounded-xl bg-accent px-4 py-2 font-bold text-navy-950';
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl font-bold">{t('acc_title')}</h1>
      <div className="rounded-xl border border-line p-4">
        <p className="text-xl font-bold">{s.name}</p>
        <p className="text-mist">{t(`role_${s.role}` as Key)}</p>
        <p className={`mt-2 text-sm ${pending ? 'text-amber-300' : 'text-emerald-300'}`}>{t('acc_status')}: {pending ? t('admin_pending') : t('acc_active')}</p>
      </div>
      {pending && <p className="text-amber-300">{t('auth_pending')}</p>}
      <div className="flex flex-wrap gap-3">
        {mine ? <Link className={link} href={`/${params.lang}/players/${mine.id}`}>{mine.name}</Link>
          : (s.role === 'player' || s.role === 'club' || canWrite(s)) && <Link className={link} href={`/${params.lang}/register`}>{t('nav_register')}</Link>}
        {canWrite(s) && <Link className={link} href={`/${params.lang}/data`}>{t('nav_data')}</Link>}
        {s.role === 'admin' && <Link className={link} href={`/${params.lang}/admin`}>{t('nav_admin')}</Link>}
        <Link className="rounded-xl border border-line px-4 py-2" href={`/${params.lang}/players`}>{t('nav_players')}</Link>
      </div>
    </div>
  );
}
