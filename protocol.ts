import type { SeasonStats } from '@/types';

/** Match protocol CSV (comma or semicolon, as exported by Excel). Columns:
 *  player_id, match_date, goals, assists, plus_minus, shots, saves, goals_against
 *  An empty cell means "not recorded", not zero. */
export interface ProtocolRow { playerId: string; date: string; goals?: number; assists?: number; plusMinus?: number; shots?: number; saves?: number; goalsAgainst?: number }
export interface ImportError { line: number; message: string }

const COLS: Record<string, keyof ProtocolRow> = { player_id: 'playerId', match_date: 'date', goals: 'goals', assists: 'assists', plus_minus: 'plusMinus', shots: 'shots', saves: 'saves', goals_against: 'goalsAgainst' };

export function parseProtocolCsv(text: string): { rows: ProtocolRow[]; errors: ImportError[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  const rows: ProtocolRow[] = [], errors: ImportError[] = [];
  if (!lines.length) return { rows, errors: [{ line: 1, message: 'empty file' }] };
  const sep = lines[0].includes(';') ? ';' : ',';
  const head = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  if (!head.includes('player_id') || !head.includes('match_date')) return { rows, errors: [{ line: 1, message: 'header must contain player_id and match_date' }] };
  lines.slice(1).forEach((l, i) => {
    const cells = l.split(sep).map((c) => c.trim()), row: Record<string, unknown> = {};
    let bad = '';
    head.forEach((h, j) => {
      const key = COLS[h], c = cells[j] ?? '';
      if (!key || c === '') return;
      if (key === 'playerId' || key === 'date') { row[key] = c; return; }
      const n = Number(c.replace(',', '.'));
      if (!Number.isFinite(n) || (key !== 'plusMinus' && n < 0)) bad = `${h}: "${c}" is not a valid number`; else row[key] = n;
    });
    if (!row.playerId || !/^\d{4}-\d{2}-\d{2}$/.test(String(row.date ?? ''))) bad ||= 'player_id and match_date (YYYY-MM-DD) are required';
    if (bad) errors.push({ line: i + 2, message: bad }); else rows.push(row as unknown as ProtocolRow);
  });
  return { rows, errors };
}

/** Season totals per player. A stat with no recorded value in any row stays undefined. */
export function aggregateStats(rows: ProtocolRow[]): Map<string, SeasonStats> {
  const by = new Map<string, ProtocolRow[]>();
  rows.forEach((r) => by.set(r.playerId, [...(by.get(r.playerId) ?? []), r]));
  const sum = (rs: ProtocolRow[], k: 'goals' | 'assists' | 'plusMinus' | 'shots' | 'saves' | 'goalsAgainst') =>
    rs.some((r) => r[k] !== undefined) ? rs.reduce((s, r) => s + (r[k] ?? 0), 0) : undefined;
  const out = new Map<string, SeasonStats>();
  by.forEach((rs, id) => {
    const matches = new Set(rs.map((r) => r.date)).size, saves = sum(rs, 'saves'), ga = sum(rs, 'goalsAgainst');
    const s: SeasonStats = { matches, goals: sum(rs, 'goals'), assists: sum(rs, 'assists'), plusMinus: sum(rs, 'plusMinus'), shots: sum(rs, 'shots') };
    if (saves !== undefined && ga !== undefined && saves + ga > 0) { s.savePct = +((saves / (saves + ga)) * 100).toFixed(1); s.gaa = +(ga / matches).toFixed(2); }
    out.set(id, s);
  });
  return out;
}

/** Imported totals replace the matching fields; fields the file did not record keep their old value. */
export const mergeStats = (base: SeasonStats, agg: SeasonStats): SeasonStats =>
  ({ ...base, ...Object.fromEntries(Object.entries(agg).filter(([, v]) => v !== undefined)) });
