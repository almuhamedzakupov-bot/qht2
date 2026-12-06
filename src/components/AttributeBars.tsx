'use client';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import type { PlayerView } from '@/types';
import { attrKeys } from '@/lib/rating';
import { ROLE_STYLE, roleOf } from '@/lib/utils';

export function AttributeBars({ player }: { player: PlayerView }) {
  const { t } = useT();
  const bar = ROLE_STYLE[roleOf(player.position)].bar;
  return (
    <div className="space-y-1.5">
      {attrKeys(player.position).map((k) => {
        const v = player.attributes[k];
        const has = typeof v === 'number';
        return (
          <div key={k} className="grid grid-cols-[7.5rem_1fr_1.75rem] items-center gap-2 text-xs" title={has ? undefined : t('missing_data')}>
            <span className="truncate">{t(`attr_${k}` as Key)}</span>
            <div className="h-1.5 rounded bg-line"><div className={`h-full rounded ${bar}`} style={{ width: has ? `${v}%` : 0 }} /></div>
            <b className="text-right">{has ? v : '—'}</b>
          </div>
        );
      })}
    </div>
  );
}
