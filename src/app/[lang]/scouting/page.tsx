import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { canScout, getSession } from '@/lib/auth';
import { repo } from '@/lib/repository';
import { ScoutingCenter } from '@/components/ScoutingCenter';

export const dynamic = 'force-dynamic';

export default async function ScoutingPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const s = await getSession();
  if (!s) redirect(`/${params.lang}/signin`);
  if (!canScout(s)) return <p className="text-amber-300">{t(s.role === 'scout' ? 'auth_pending' : 'auth_forbidden')}</p>;
  const players = await repo.listPlayers();
  return (
    <div>
      <h1 className="mb-5 text-3xl font-bold">{t('nav_scouting')}</h1>
      <ScoutingCenter players={players} />
    </div>
  );
}
