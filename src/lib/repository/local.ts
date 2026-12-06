import { DEMO_ORGS, DEMO_PLAYERS } from '@/data/demo';
import { BaseRepository } from './base';

export class LocalRepository extends BaseRepository {
  protected async load() {
    return { players: DEMO_PLAYERS, orgs: DEMO_ORGS };
  }
}
