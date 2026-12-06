import type { OrganizationView, PlayerFilters, PlayerView, Summary } from '@/types';

/** The only data contract the UI depends on. Swap the implementation, not the pages. */
export interface Repository {
  listPlayers(filters?: PlayerFilters): Promise<PlayerView[]>;
  getPlayer(id: string): Promise<PlayerView | null>;
  listOrganizations(): Promise<OrganizationView[]>;
  getSummary(): Promise<Summary>;
}
