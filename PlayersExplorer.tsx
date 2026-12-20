'use client';
import { useMemo, useState } from 'react';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import type { AgeCategory, PlayerFilters, PlayerView, Position } from '@/types';
import { filterPlayers } from '@/lib/filters';
import { PlayerCard } from './PlayerCard';

const AGES: AgeCategory[] = ['U12', 'U14', 'U16', 'U18', 'U20'];
const POSITIONS: Position[] = ['C', 'LW', 'RW', 'D', 'G'];
const field = 'rounded-lg border border-line bg-navy-800 px-3 py-2 text-sm';

/** Filters in memory for the prototype. For a large DB, move `filterPlayers` to the server via searchParams. */
export function PlayersExplorer({ players }: { players: PlayerView[] }) {
  const { t } = useT();
  const [f, setF] = useState<PlayerFilters>({});
  const set = <K extends keyof PlayerFilters>(k: K, v: PlayerFilters[K] | '') => setF((c) => ({ ...c, [k]: v === '' ? undefined : v }));

  const cities = useMemo(() => [...new Set(players.map((p) => p.city))].sort(), [players]);
  const orgs = useMemo(() => [...new Map(players.map((p) => [p.orgId, p.orgName])).entries()], [players]);
  const list = useMemo(() => filterPlayers(players, f), [players, f]);

  const all = `${t('f_all')}`;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input className={`${field} min-w-[10rem] flex-1`} placeholder={t('f_search')} value={f.q ?? ''} onChange={(e) => set('q', e.target.value)} />
        <select className={field} value={f.age ?? ''} onChange={(e) => set('age', e.target.value as AgeCategory)} aria-label={t('f_age')}>
          <option value="">{t('f_age')}: {all}</option>{AGES.map((a) => <option key={a}>{a}</option>)}
        </select>
        <select className={field} value={f.position ?? ''} onChange={(e) => set('position', e.target.value as Position)} aria-label={t('f_position')}>
          <option value="">{t('f_position')}: {all}</option>{POSITIONS.map((p) => <option key={p} value={p}>{t(`pos_${p}` as Key)}</option>)}
        </select>
        <select className={field} value={f.city ?? ''} onChange={(e) => set('city', e.target.value)} aria-label={t('f_city')}>
          <option value="">{t('f_city')}: {all}</option>{cities.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={field} value={f.orgId ?? ''} onChange={(e) => set('orgId', e.target.value)} aria-label={t('f_org')}>
          <option value="">{t('f_org')}: {all}</option>{orgs.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
        </select>
        <select className={field} value={f.status ?? ''} onChange={(e) => set('status', e.target.value as 'verified' | 'preliminary')} aria-label={t('f_status')}>
          <option value="">{t('f_status')}: {all}</option>
          <option value="verified">{t('src_verified')}</option><option value="preliminary">{t('preliminary')}</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-mist">
          {t('f_minOvr')}
          <input type="range" min={0} max={90} value={f.minOvr ?? 0} onChange={(e) => set('minOvr', +e.target.value || undefined)} />
          <b className="w-6 text-ice">{f.minOvr ?? 0}</b>
        </label>
        <button className="text-sm text-accent" onClick={() => setF({})}>{t('f_reset')}</button>
      </div>
      <p className="mb-3 text-sm text-mist">{t('results_count', { n: list.length })}</p>
      {list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((p) => <PlayerCard key={p.id} player={p} />)}</div>
      ) : <p className="text-mist">{t('no_results')}</p>}
    </div>
  );
}
