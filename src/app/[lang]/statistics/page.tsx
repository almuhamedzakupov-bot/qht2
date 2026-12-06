import type { Locale } from '@/i18n/config';
import type { Key } from '@/i18n/dictionaries';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { avg } from '@/lib/utils';
import { DemoBadge } from '@/components/Badges';

const Bar = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <div className="my-1.5 flex items-center gap-3 text-sm">
    <span className="w-28 shrink-0">{label}</span>
    <div className="h-3.5 flex-1 rounded bg-line"><div className="h-full rounded bg-accent" style={{ width: `${(value / max) * 100}%` }} /></div>
    <b className="w-8 text-right">{value}</b>
  </div>
);

export default async function StatisticsPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const players = await repo.listPlayers();
  const ages = ['U12', 'U14', 'U16', 'U18', 'U20'].map((a) => [a, avg(players.filter((p) => p.ageCategory === a).map((p) => p.ovr))] as const).filter((x): x is readonly [string, number] => x[1] !== null);
  const pos = ['C', 'LW', 'RW', 'D', 'G'].map((p) => [p, players.filter((x) => x.position === p).length] as const);
  return (
    <div className="space-y-8">
      <div><h1 className="mb-2 text-3xl font-bold">{t('nav_stats')}</h1><p className="flex items-center gap-2 text-sm text-mist"><DemoBadge /> {t('demo_notice')}</p></div>
      <section><h2 className="mb-2 text-xl font-bold">{t('stats_by_age')}</h2>{ages.map(([a, v]) => <Bar key={a} label={a} value={v} max={100} />)}</section>
      <section><h2 className="mb-2 text-xl font-bold">{t('stats_by_pos')}</h2>{pos.map(([p, n]) => <Bar key={p} label={t(`pos_${p}` as Key)} value={n} max={Math.max(...pos.map((x) => x[1]), 1)} />)}</section>
    </div>
  );
}
