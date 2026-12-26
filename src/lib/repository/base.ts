import type { Organization, OrganizationView, Player, PlayerFilters, PlayerView, SeasonStats, Summary } from '@/types';
import { applyMeasurements, type Measurement } from '@/lib/measurements';
import { enrich } from '@/lib/rating';
import { filterPlayers } from '@/lib/filters';
import { avg } from '@/lib/utils';
import type { NewPlayer, Repository } from './types';

/** Subclasses only load raw rows. Rating, filtering and aggregation live here, once. */
export abstract class BaseRepository implements Repository {
  protected abstract load(): Promise<{ players: Player[]; orgs: Organization[]; measurements: Measurement[] }>;
  protected abstract persistMeasurements(ms: Measurement[]): Promise<void>;
  protected abstract persistPlayer(p: Player): Promise<void>;
  protected abstract persistStats(stats: Map<string, SeasonStats>): Promise<void>;

  private async views(): Promise<{ orgs: Organization[]; players: PlayerView[] }> {
    const { players, orgs, measurements } = await this.load();
    const names = new Map(orgs.map((o) => [o.id, o.name]));
    const by = new Map<string, Measurement[]>();
    measurements.forEach((m) => by.set(m.playerId, [...(by.get(m.playerId) ?? []), m]));
    return { orgs, players: players.map((p) => enrich(applyMeasurements(p, by.get(p.id)), names.get(p.orgId) ?? '—')) };
  }

  async listPlayers(filters: PlayerFilters = {}) {
    return filterPlayers((await this.views()).players, filters);
  }

  async getPlayer(id: string) {
    return (await this.views()).players.find((p) => p.id === id) ?? null;
  }

  async listOrganizations(): Promise<OrganizationView[]> {
    const { orgs, players } = await this.views();
    return orgs.map((o) => {
      const roster = players.filter((p) => p.orgId === o.id);
      return { ...o, players: roster, avgOvr: avg(roster.map((p) => p.ovr)) };
    });
  }

  async getSummary(): Promise<Summary> {
    const { orgs, players } = await this.views();
    return { players: players.length, organizations: orgs.length, matches: players.reduce((s, p) => s + p.stats.matches, 0), profiles: players.length };
  }

  async saveMeasurements(ms: Measurement[]) {
    const known = new Set((await this.load()).players.map((p) => p.id));
    const ok = ms.filter((m) => known.has(m.playerId));
    if (ok.length) await this.persistMeasurements(ok);
    return ok.length;
  }

  async saveStats(stats: Map<string, SeasonStats>) {
    const known = new Set((await this.load()).players.map((p) => p.id));
    const ok = new Map([...stats].filter(([id]) => known.has(id)));
    if (ok.size) await this.persistStats(ok);
    return ok.size;
  }

  async findByOwner(userId: string) {
    return (await this.views()).players.find((p) => p.ownerId === userId) ?? null;
  }

  async createPlayer(i: NewPlayer) {
    const org = (await this.load()).orgs.find((o) => o.id === i.orgId);
    if (!org) return null;
    const p: Player = {
      id: crypto.randomUUID(), name: i.name, nationality: 'KZ', ageCategory: i.ageCategory, position: i.position, city: org.city, orgId: org.id,
      attributes: {}, dataSource: 'unverified', evidence: { tests: false, coach: false, ai: false, matches: false },
      physical: {}, stats: { matches: 0 }, ratingHistory: [], coachRating: null, isDemo: false,
      ownerId: i.ownerId, createdById: i.createdById, consentAt: new Date().toISOString(), consentBy: i.consentBy,
    };
    await this.persistPlayer(p);
    return p.id;
  }
}
