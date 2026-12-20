'use client';
import Link from 'next/link';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import type { PlayerView } from '@/types';
import { attrKeys } from '@/lib/rating';
import { PlayerCard } from './PlayerCard';
import { PlayersExplorer } from './PlayersExplorer';
import { StatusBadges, ConfidenceMeter } from './Badges';
import { useScout } from './ScoutProvider';

export function ScoutingCenter({ players }: { players: PlayerView[] }) {
  const { t, lang } = useT();
  const { compare, watch, clearCompare } = useScout();
  const picked = compare.map((id) => players.find((p) => p.id === id)).filter((p): p is PlayerView => !!p);
  const watched = players.filter((p) => watch.includes(p.id));
  const keys = picked[0] ? attrKeys(picked[0].position) : [];
  const best = (vals: (number | null | undefined)[]) => Math.max(...vals.map((v) => (typeof v === 'number' ? v : -1)));

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">{t('compare_title')}</h2>
          {picked.length > 0 && <button className="text-sm text-accent" onClick={clearCompare}>✕</button>}
        </div>
        {picked.length ? (
          <div className="overflow-x-auto rounded-xl border border-line bg-navy-800">
            <table className="w-full min-w-[480px] text-sm">
              <thead><tr><th className="p-3 text-left" />{picked.map((p) => (
                <th key={p.id} className="p-3 text-left"><Link className="text-accent" href={`/${lang}/players/${p.id}`}>{p.name}</Link>
                  <div className="text-xs font-normal text-mist">{p.ageCategory} · {t(`pos_${p.position}` as Key)} · {p.orgName}</div></th>))}</tr></thead>
              <tbody>
                <Row label={t('ovr_label')} cells={picked.map((p) => p.ovr)} hi={best(picked.map((p) => p.ovr))} />
                {keys.map((k) => <Row key={k} label={t(`attr_${k}` as Key)} cells={picked.map((p) => p.attributes[k])} hi={best(picked.map((p) => p.attributes[k]))} />)}
                <tr className="border-t border-line"><td className="p-3 text-mist">{t('confidence')}</td>{picked.map((p) => <td key={p.id} className="p-3"><ConfidenceMeter value={p.confidence} /></td>)}</tr>
                <tr className="border-t border-line"><td className="p-3 text-mist">{t('verification')}</td>{picked.map((p) => <td key={p.id} className="p-3"><StatusBadges player={p} /></td>)}</tr>
              </tbody>
            </table>
          </div>
        ) : <p className="text-mist">{t('compare_hint')}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{t('watchlist_title')}</h2>
        {watched.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{watched.map((p) => <PlayerCard key={p.id} player={p} />)}</div>
          : <p className="text-mist">{t('watchlist_empty')}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{t('nav_players')}</h2>
        <PlayersExplorer players={players} />
      </section>
    </div>
  );
}

function Row({ label, cells, hi }: { label: string; cells: (number | null | undefined)[]; hi: number }) {
  return (
    <tr className="border-t border-line">
      <td className="p-3 text-mist">{label}</td>
      {cells.map((v, i) => <td key={i} className={`p-3 ${v === hi ? 'font-bold text-accent' : ''}`}>{typeof v === 'number' ? v : '—'}</td>)}
    </tr>
  );
}
