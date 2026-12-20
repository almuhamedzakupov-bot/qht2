import type { AttrKey, Attributes, DataSource, Player, Position } from '@/types';
import { attrKeys } from '@/lib/rating';

/** One observation of one attribute. Raw input: many per player, never overwritten. */
export interface Measurement {
  playerId: string; attr: AttrKey; value: number; source: DataSource; observer?: string; date: string; // ISO date
}

// Which source wins when several measured the same attribute. Higher beats lower; same level: newest wins.
const PRIORITY: Record<DataSource, number> = { verified: 3, coach: 2, ai: 1, unverified: 0 };
export const isValidValue = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 1 && v <= 99;

export interface Resolved {
  attributes: Attributes;                        // missing = null, never 0
  sources: Partial<Record<AttrKey, DataSource>>; // where each value came from
  rejected: Measurement[];                       // out-of-range or not an attribute of this position
}

export function resolveAttributes(position: Position, ms: Measurement[]): Resolved {
  const keys = attrKeys(position), best = new Map<AttrKey, Measurement>(), rejected: Measurement[] = [];
  for (const m of ms) {
    if (!keys.includes(m.attr) || !isValidValue(m.value)) { rejected.push(m); continue; }
    const cur = best.get(m.attr);
    if (!cur || PRIORITY[m.source] > PRIORITY[cur.source] || (PRIORITY[m.source] === PRIORITY[cur.source] && m.date > cur.date)) best.set(m.attr, m);
  }
  const attributes: Attributes = {}, sources: Resolved['sources'] = {};
  for (const k of keys) { attributes[k] = best.get(k)?.value ?? null; if (best.has(k)) sources[k] = best.get(k)!.source; }
  return { attributes, sources, rejected };
}

/** Overall label of a profile = its weakest source among the present values. Honest, not optimistic. */
export function overallSource(sources: Resolved['sources']): DataSource {
  const v = Object.values(sources);
  return v.length ? v.reduce((a, b) => (PRIORITY[a] <= PRIORITY[b] ? a : b)) : 'unverified';
}

export const weakest = (a: DataSource, b: DataSource): DataSource => (PRIORITY[a] <= PRIORITY[b] ? a : b);

/** Overlay a player's measurements on the base profile. Only measured attributes change; the rest stay as they were. */
export function applyMeasurements(p: Player, ms: Measurement[] = []): Player {
  if (!ms.length) return p;
  const r = resolveAttributes(p.position, ms), used = Object.keys(r.sources) as AttrKey[];
  if (!used.length) return p;
  const attributes: Attributes = { ...p.attributes };
  used.forEach((k) => { attributes[k] = r.attributes[k]; });
  const srcs = Object.values(r.sources);
  return {
    ...p, attributes, dataSource: weakest(p.dataSource, overallSource(r.sources)),
    evidence: { ...p.evidence, tests: p.evidence.tests || srcs.includes('verified'), coach: p.evidence.coach || srcs.includes('coach'), ai: p.evidence.ai || srcs.includes('ai') },
  };
}
