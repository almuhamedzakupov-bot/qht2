import type { Organization, OrganizationView, Player, PlayerFilters, PlayerView, Summary } from '@/types';
import { enrich } from '@/lib/rating';
import { filterPlayers } from '@/lib/filters';
import { avg } from '@/lib/utils';
import type { Repository } from './types';

/** Subclasses only load raw rows. Rating, filtering and aggregation live here, once. */
export abstract class BaseRepository implements Repository {
  protected abstract load(): Promise<{ players: Player[]; orgs: Organization[] }>;

  private async views(): Promise<{ orgs: Organization[]; players: PlayerView[] }> {
    const { players, orgs } = await this.load();
    const names = new Map(orgs.map((o) => [o.id, o.name]));
    return { orgs, players: players.map((p) => enrich(p, names.get(p.orgId) ?? '—')) };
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
}
