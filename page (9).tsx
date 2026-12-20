import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { PlayersExplorer } from '@/components/PlayersExplorer';
import { DemoBadge } from '@/components/Badges';

export default async function PlayersPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const players = await repo.listPlayers();
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">{t('nav_players')}</h1>
      <p className="mb-5 flex items-center gap-2 text-sm text-mist"><DemoBadge /> {t('demo_notice')}</p>
      <PlayersExplorer players={players} />
    </div>
  );
}
