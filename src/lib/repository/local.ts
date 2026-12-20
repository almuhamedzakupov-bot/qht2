import { DEMO_ORGS, DEMO_PLAYERS } from '@/data/demo';
import type { Measurement } from '@/lib/measurements';
import { mergeStats } from '@/lib/importers/protocol';
import type { Player, SeasonStats } from '@/types';
import { BaseRepository } from './base';

// In-memory overlay on the demo data. Survives hot reload, NOT a server restart or a serverless cold start.
// For data that must stay, use DATA_SOURCE=postgres.
type Store = { ms: Measurement[]; stats: Map<string, SeasonStats>; players: Player[] };
const g = globalThis as unknown as { __qht?: Store };
const store: Store = (g.__qht ??= { ms: [], stats: new Map<string, SeasonStats>(), players: [] });

export class LocalRepository extends BaseRepository {
  protected async load() {
    const players = DEMO_PLAYERS.map((p) => (store.stats.has(p.id) ? { ...p, stats: mergeStats(p.stats, store.stats.get(p.id)!) } : p));
    return { players: [...players, ...store.players], orgs: DEMO_ORGS, measurements: store.ms };
  }
  protected async persistMeasurements(ms: Measurement[]) { store.ms.push(...ms); }
  protected async persistPlayer(p: Player) { store.players.push(p); }
  protected async persistStats(stats: Map<string, SeasonStats>) { stats.forEach((s, id) => store.stats.set(id, s)); }
}
