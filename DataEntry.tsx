'use client';
import { useState } from 'react';
import { useFormState } from 'react-dom';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { attrKeys } from '@/lib/rating';
import type { Position } from '@/types';
import { importProtocol, submitMeasurements, type FormState } from '@/app/[lang]/data/actions';

export interface PlayerOption { id: string; name: string; position: Position; orgName: string }
const input = 'w-full rounded-lg border border-line bg-navy-950 px-3 py-2';
const MSG: Record<string, Key> = { need_signin: 'res_need_signin', forbidden: 'auth_forbidden', invalid: 'res_invalid', no_player: 'res_no_player' };

function Result({ s }: { s: FormState }) {
  const { t } = useT();
  if (!s.code) return null;
  const ok = s.code === 'ok';
  return (
    <div className={`mt-3 rounded-lg border px-3 py-2 text-sm ${ok ? 'border-emerald-500 text-emerald-300' : 'border-amber-400 text-amber-300'}`} role="status">
      {ok ? t('res_saved', { n: s.n ?? 0 }) : t(MSG[s.code])}
      {!!s.skipped && <div>{t('res_skipped', { n: s.skipped })}</div>}
      {s.lines && <pre className="mt-1 whitespace-pre-wrap text-xs text-mist">{s.lines}</pre>}
    </div>
  );
}

export function DataEntry({ players, persistent, today }: { players: PlayerOption[]; persistent: boolean; today: string }) {
  const { t } = useT();
  const [id, setId] = useState(players[0]?.id ?? '');
  const [m, fm] = useFormState(submitMeasurements, { code: null } as FormState);
  const [c, fc] = useFormState(importProtocol, { code: null } as FormState);
  const player = players.find((p) => p.id === id);
  return (
    <div className="space-y-6">
      {!persistent && <p className="rounded-lg border border-amber-400 px-3 py-2 text-sm text-amber-300">{t('res_not_persistent')}</p>}
      <form action={fm} className="space-y-3 rounded-xl border border-line p-4">
        <h2 className="text-xl font-bold">{t('data_form_title')}</h2>
        <label className="block text-sm text-mist">{t('data_player')}
          <select name="playerId" value={id} onChange={(e) => setId(e.target.value)} className={input}>
            {players.map((p) => <option key={p.id} value={p.id}>{p.name} · {t(`pos_${p.position}` as Key)} · {p.orgName}</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm text-mist">{t('data_source')}
            <select name="source" defaultValue="coach" className={input}>
              {(['verified', 'coach', 'ai', 'unverified'] as const).map((s) => <option key={s} value={s}>{t(`src_${s}` as Key)}</option>)}
            </select>
          </label>
          <label className="block text-sm text-mist">{t('data_date')}<input name="date" type="date" defaultValue={today} required className={input} /></label>
        </div>
        <p className="text-sm text-mist">{t('data_hint')}</p>
        <div key={id} className="grid gap-3 sm:grid-cols-4">
          {player && attrKeys(player.position).map((k) => (
            <label key={k} className="block text-sm text-mist">{t(`attr_${k}` as Key)}<input name={`a_${k}`} type="number" min={1} max={99} step={1} inputMode="numeric" className={input} /></label>
          ))}
        </div>
        <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('data_save')}</button>
        <Result s={m} />
      </form>
      <form action={fc} className="space-y-3 rounded-xl border border-line p-4">
        <h2 className="text-xl font-bold">{t('data_csv_title')}</h2>
        <p className="text-sm text-mist">{t('data_csv_hint')}</p>
        <input name="file" type="file" accept=".csv,text/csv" required className="block text-sm" />
        <a href="/sample-protocol.csv" download className="block text-sm text-accent underline">{t('data_sample')}</a>
        <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('data_csv_import')}</button>
        <Result s={c} />
      </form>
    </div>
  );
}
