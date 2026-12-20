'use server';
import { canWrite, getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { repo } from '@/lib/repository';
import { attrKeys } from '@/lib/rating';
import { isValidValue, type Measurement } from '@/lib/measurements';
import { aggregateStats, parseProtocolCsv } from '@/lib/importers/protocol';
import type { DataSource } from '@/types';

export type Code = 'ok' | 'need_signin' | 'forbidden' | 'invalid' | 'no_player' | null;
export interface FormState { code: Code; n?: number; skipped?: number; lines?: string }

async function auth(): Promise<{ code: Code; name?: string }> {
  const s = await getSession();
  if (!s) return { code: 'need_signin' };
  return canWrite(s) ? { code: null, name: s.name } : { code: 'forbidden' };
}
const SOURCES: DataSource[] = ['verified', 'coach', 'ai', 'unverified'];
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

export async function submitMeasurements(_: FormState, f: FormData): Promise<FormState> {
  const who = await auth();
  if (who.code) return { code: who.code };
  const player = await repo.getPlayer(str(f, 'playerId'));
  if (!player) return { code: 'no_player' };
  const source = str(f, 'source') as DataSource, date = str(f, 'date'), observer = who.name!; // author comes from the signed-in account, not from the form
  if (!SOURCES.includes(source) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { code: 'invalid' };
  const ms: Measurement[] = [];
  for (const attr of attrKeys(player.position)) {
    const raw = str(f, `a_${attr}`);
    if (raw === '') continue; // not measured: skipped, never zero
    const value = Number(raw);
    if (!isValidValue(value) || !Number.isInteger(value)) return { code: 'invalid' };
    ms.push({ playerId: player.id, attr, value, source, observer, date });
  }
  if (!ms.length) return { code: 'invalid' };
  const n = await repo.saveMeasurements(ms);
  revalidatePath('/', 'layout');
  return { code: 'ok', n };
}

export async function importProtocol(_: FormState, f: FormData): Promise<FormState> {
  const who = await auth();
  if (who.code) return { code: who.code };
  const file = f.get('file');
  if (!(file instanceof File) || file.size === 0 || file.size > 1_000_000) return { code: 'invalid' };
  const { rows, errors } = parseProtocolCsv(await file.text());
  if (!rows.length) return { code: 'invalid', skipped: errors.length, lines: errors.slice(0, 5).map((e) => `${e.line}: ${e.message}`).join('\n') };
  const n = await repo.saveStats(aggregateStats(rows));
  revalidatePath('/', 'layout');
  return { code: 'ok', n, skipped: errors.length, lines: errors.slice(0, 5).map((e) => `${e.line}: ${e.message}`).join('\n') };
}
