import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { canEditPlayer, canWrite, getSession } from '@/lib/auth';
import { DataEntry } from '@/components/DataEntry';

export const dynamic = 'force-dynamic';

export default async function DataPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const s = await getSession();
  if (!s) redirect(`/${params.lang}/signin`);
  if (!canWrite(s)) return <p className="text-amber-300">{t(s.role === 'coach' || s.role === 'scout' ? 'auth_pending' : 'auth_forbidden')}</p>;
  const players = (await repo.listPlayers()).filter((p) => canEditPlayer(s, p)).map((p) => ({ id: p.id, name: p.name, position: p.position, orgName: p.orgName }));
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">{t('data_title')}</h1>
      <p className="mb-5 text-mist">{t('data_intro')}</p>
      {players.length === 0 && <p className="mb-4 rounded-lg border border-line p-3 text-sm text-mist">{t('data_no_roster')}</p>}
      <DataEntry players={players} persistent={process.env.DATA_SOURCE === 'postgres'} today={new Date().toISOString().slice(0, 10)} />
    </div>
  );
}
