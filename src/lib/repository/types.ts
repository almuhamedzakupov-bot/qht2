import type { Measurement } from '@/lib/measurements';
import type { AgeCategory, OrganizationView, Position, SeasonStats, PlayerFilters, PlayerView, Summary } from '@/types';

/** The only data contract the UI depends on. Swap the implementation, not the pages. */
export interface NewPlayer { name: string; ageCategory: AgeCategory; position: Position; orgId: string; ownerId: string | null; createdById: string; consentBy: string }

export interface Repository {
  listPlayers(filters?: PlayerFilters): Promise<PlayerView[]>;
  getPlayer(id: string): Promise<PlayerView | null>;
  listOrganizations(): Promise<OrganizationView[]>;
  getSummary(): Promise<Summary>;
  findByOwner(userId: string): Promise<PlayerView | null>;
  /** New profile: no ratings, no tests, "unverified". Returns the new id, or null if the organization does not exist. */
  createPlayer(input: NewPlayer): Promise<string | null>;
  /** Writes. Raw inputs only; ratings are always recomputed on read. */
  saveMeasurements(ms: Measurement[]): Promise<number>;
  /** Season totals per player id. Unknown ids are ignored. Returns how many players were updated. */
  saveStats(stats: Map<string, SeasonStats>): Promise<number>;
}
