import type { Organization, Player, SeasonStats } from '@/types';
import type { Measurement } from '@/lib/measurements';
import { mergeStats } from '@/lib/importers/protocol';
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
    const [players, orgs, ms] = await Promise.all([prisma.player.findMany(), prisma.organization.findMany(), prisma.measurement.findMany()]);
    return {
      measurements: ms.map((m: any): Measurement => ({ playerId: m.playerId, attr: m.attr, value: m.value, source: m.source, observer: m.observer ?? undefined, date: m.measuredAt.toISOString().slice(0, 10) })),
      players: players.map((r: any): Player => ({
        id: r.id, name: r.name, nationality: r.nationality, ageCategory: r.ageCategory, position: r.position,
        city: r.city, orgId: r.orgId, attributes: r.attributes, dataSource: r.dataSource, evidence: r.evidence,
        physical: r.physical, stats: r.stats, ratingHistory: r.ratingHistory, coachRating: r.coachRating, isDemo: r.isDemo,
        ownerId: r.ownerId, createdById: r.createdById, consentAt: r.consentAt ? r.consentAt.toISOString() : null, consentBy: r.consentBy,
      })),
      orgs: orgs.map((o: any): Organization => ({
        id: o.id, name: o.name, type: o.type === 'TEAM' ? 'team' : 'academy', city: o.city, founded: o.founded, isDemo: o.isDemo,
      })),
    };
  }

  protected async persistPlayer(p: Player) {
    const prisma = await db();
    const { id, name, nationality, ageCategory, position, city, orgId, dataSource, ownerId, createdById, consentBy } = p;
    await prisma.player.create({ data: { id, name, nationality, ageCategory, position, city, orgId, dataSource, ownerId, createdById, consentBy, consentAt: new Date(p.consentAt!), isDemo: false, evidence: p.evidence, attributes: p.attributes, physical: p.physical, stats: p.stats, ratingHistory: p.ratingHistory } });
  }

  protected async persistMeasurements(ms: Measurement[]) {
    const prisma = await db();
    await prisma.measurement.createMany({ data: ms.map((m) => ({ playerId: m.playerId, attr: m.attr, value: m.value, source: m.source, observer: m.observer ?? null, measuredAt: new Date(m.date) })) });
  }

  protected async persistStats(stats: Map<string, SeasonStats>) {
    const prisma = await db();
    for (const [id, agg] of stats) {
      const row = await prisma.player.findUnique({ where: { id } });
      if (row) await prisma.player.update({ where: { id }, data: { stats: mergeStats(row.stats, agg) } });
    }
  }
}
