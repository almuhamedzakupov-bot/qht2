import type { Organization, Player } from '@/types';
import { BaseRepository } from './base';

// Lazy singleton so the app runs without @prisma/client being generated when DATA_SOURCE=local.
/* eslint-disable @typescript-eslint/no-explicit-any */
let client: any;
async function db() {
  if (!client) {
    const { PrismaClient } = await import('@prisma/client');
    client = new PrismaClient();
  }
  return client;
}

export class PrismaRepository extends BaseRepository {
  protected async load() {
    const prisma = await db();
    const [players, orgs] = await Promise.all([prisma.player.findMany(), prisma.organization.findMany()]);
    return {
      players: players.map((r: any): Player => ({
        id: r.id, name: r.name, nationality: r.nationality, ageCategory: r.ageCategory, position: r.position,
        city: r.city, orgId: r.orgId, attributes: r.attributes, dataSource: r.dataSource, evidence: r.evidence,
        physical: r.physical, stats: r.stats, ratingHistory: r.ratingHistory, coachRating: r.coachRating, isDemo: r.isDemo,
      })),
      orgs: orgs.map((o: any): Organization => ({
        id: o.id, name: o.name, type: o.type === 'TEAM' ? 'team' : 'academy', city: o.city, founded: o.founded, isDemo: o.isDemo,
      })),
    };
  }
}
