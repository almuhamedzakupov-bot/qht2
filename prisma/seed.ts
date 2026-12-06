import { PrismaClient } from '@prisma/client';
import { DEMO_ORGS, DEMO_PLAYERS } from '../src/data/demo';

const prisma = new PrismaClient();

async function main() {
  for (const o of DEMO_ORGS) {
    const data = { name: o.name, type: o.type === 'team' ? ('TEAM' as const) : ('ACADEMY' as const), city: o.city, founded: o.founded, isDemo: true };
    await prisma.organization.upsert({ where: { id: o.id }, update: data, create: { id: o.id, ...data } });
  }
  for (const p of DEMO_PLAYERS) {
    const data = {
      name: p.name, nationality: p.nationality, ageCategory: p.ageCategory, position: p.position, city: p.city,
      dataSource: p.dataSource, evidence: p.evidence as object, attributes: p.attributes as object,
      physical: p.physical as object, stats: p.stats as object, ratingHistory: p.ratingHistory as object,
      coachRating: p.coachRating, isDemo: true, orgId: p.orgId,
    };
    await prisma.player.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }
  console.log(`Seeded ${DEMO_ORGS.length} organizations, ${DEMO_PLAYERS.length} players`);
}

main().finally(() => prisma.$disconnect());
