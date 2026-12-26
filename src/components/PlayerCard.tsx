'use client';
import Link from 'next/link';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import type { PlayerView } from '@/types';
import { cn, initials, ROLE_STYLE, roleOf } from '@/lib/utils';
import { AttributeBars } from './AttributeBars';
import { DemoBadge, StatusBadges } from './Badges';
import { useScout } from './ScoutProvider';
import { useSession } from './SessionProvider';

export function PlayerCard({ player: p }: { player: PlayerView }) {
  const { t, lang } = useT();
  const scout = useScout();
  const { canScout } = useSession();
  const style = ROLE_STYLE[roleOf(p.position)];
  const inCompare = scout.compare.includes(p.id);
  const inWatch = scout.watch.includes(p.id);

  return (
    <div className={cn('relative rounded-2xl rounded-br-[2.5rem] border bg-gradient-to-br from-navy-700 to-navy-900 p-4 transition hover:-translate-y-0.5', style.border)}>
      <Link href={`/${lang}/players/${p.id}`} className="block">
        <div className="flex items-center justify-between">
          <div className={cn('text-4xl font-extrabold leading-none', style.text)}>
            {p.ovr ?? '—'}
            <small className="block text-[11px] font-semibold text-mist">OVR · {p.position}</small>
          </div>
          <div className={cn('grid h-16 w-16 place-items-center rounded-full border-2 bg-navy-800 text-xl font-extrabold', style.border)}>{initials(p.name)}</div>
        </div>
        <div className="mt-2 flex items-center gap-2"><b>{p.name}</b><DemoBadge /></div>
        <div className="text-xs text-mist">🇰🇿 {p.ageCategory} · {t(`pos_${p.position}` as Key)}</div>
        <div className="mb-2 text-xs text-mist">{p.orgName}</div>
        <div className="mb-3"><StatusBadges player={p} /></div>
        <AttributeBars player={p} />
      </Link>
      {canScout && <div className="mt-3 flex gap-2 text-xs">
        <button onClick={() => scout.toggleCompare(p.id, p.position === 'G')}
          className={cn('rounded-lg border border-line px-3 py-1', inCompare ? 'bg-accent text-navy-950' : 'bg-navy-800')}>
          {inCompare ? t('in_compare') : t('compare')}
        </button>
        <button onClick={() => scout.toggleWatch(p.id)}
          className={cn('rounded-lg border border-line px-3 py-1', inWatch ? 'bg-accent text-navy-950' : 'bg-navy-800')}>
          {inWatch ? t('in_watch') : t('watch')}
        </button>
      </div>}
    </div>
  );
}
