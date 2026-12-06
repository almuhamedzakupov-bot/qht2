import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { ScoutingCenter } from '@/components/ScoutingCenter';

export default async function ScoutingPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const players = await repo.listPlayers();
  return (
    <div>
      <h1 className="mb-5 text-3xl font-bold">{t('nav_scouting')}</h1>
      <ScoutingCenter players={players} />
    </div>
  );
}
