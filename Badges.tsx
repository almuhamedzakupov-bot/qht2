'use client';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import type { DataSource, PlayerView } from '@/types';
import { cn } from '@/lib/utils';

const SRC: Record<DataSource, { key: Key; cls: string }> = {
  verified: { key: 'src_verified', cls: 'bg-emerald-800' },
  coach: { key: 'src_coach', cls: 'bg-blue-800' },
  ai: { key: 'src_ai', cls: 'bg-purple-800' },
  unverified: { key: 'src_unverified', cls: 'bg-yellow-900' },
};

export function DemoBadge() {
  const { t } = useT();
  return <span className="rounded-md border border-amber-300/40 bg-amber-300/10 px-1.5 text-[11px] text-amber-300">{t('demo_badge')}</span>;
}

export function StatusBadges({ player }: { player: Pick<PlayerView, 'dataSource' | 'preliminary'> }) {
  const { t } = useT();
  const s = SRC[player.dataSource];
  return (
    <span className="inline-flex flex-wrap gap-1">
      <span className={cn('rounded-full px-2 py-0.5 text-[11px]', s.cls)}>{t(s.key)}</span>
      {player.preliminary && <span className="rounded-full bg-line px-2 py-0.5 text-[11px]">{t('preliminary')}</span>}
    </span>
  );
}

export function ConfidenceMeter({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 rounded bg-line"><div className="h-full rounded bg-accent" style={{ width: `${value}%` }} /></div>
      <b className="w-10 text-right text-sm">{value}%</b>
    </div>
  );
}
