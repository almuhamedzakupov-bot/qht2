import assert from 'node:assert/strict';
import { resolveAttributes, overallSource } from '../src/lib/measurements';
import { parseProtocolCsv, aggregateStats } from '../src/lib/importers/protocol';
import { computeOvr } from '../src/lib/rating';

const m = (attr: any, value: number, source: any, date: string) => ({ playerId: '1', attr, value, source, date });
const r = resolveAttributes('C', [m('shooting', 70, 'ai', '2026-09-01'), m('shooting', 78, 'coach', '2026-03-01'), m('shooting', 99, 'coach', '2026-06-01'), m('skating', 120, 'coach', '2026-06-01'), m('shotStopping', 80, 'coach', '2026-06-01')]);
assert.equal(r.attributes.shooting, 99, 'coach beats AI, newest coach wins');
assert.equal(r.attributes.skating, null, 'invalid value is not used and not zero');
assert.equal(r.rejected.length, 2, 'out of range + goalie attr on a center');
assert.equal(overallSource(r.sources), 'coach');
assert.equal(computeOvr('C', r.attributes), 99, 'OVR from the only present attribute');

const csv = 'player_id;match_date;goals;assists;saves;goals_against\n1;2026-10-01;2;1;;\n1;2026-10-08;;1;;\n2;2026-10-01;;;30;3\n2;2026-10-08;;;28;2\n3;bad-date;1;;;\n3;2026-10-08;x;;;';
const { rows, errors } = parseProtocolCsv(csv);
assert.equal(rows.length, 4); assert.equal(errors.length, 2);
const s = aggregateStats(rows);
assert.deepEqual([s.get('1')!.matches, s.get('1')!.goals, s.get('1')!.assists, s.get('1')!.shots], [2, 2, 2, undefined]);
assert.equal(s.get('2')!.savePct, 92.1); assert.equal(s.get('2')!.gaa, 2.5);
console.log('all automation tests passed');

// --- overlay on a base profile + repository round trip
import { applyMeasurements } from '../src/lib/measurements';
import { mergeStats } from '../src/lib/importers/protocol';
import { LocalRepository } from '../src/lib/repository/local';
(async () => {
  const repo = new LocalRepository();
  const before = (await repo.getPlayer('4'))!; // demo: AI source, shotStopping n/a for skater, composure missing
  assert.equal(before.attributes.composure ?? null, null);
  assert.equal(await repo.saveMeasurements([{ playerId: '4', attr: 'physical', value: 70, source: 'coach', observer: 'Test', date: '2026-10-10' }, { playerId: '999', attr: 'physical', value: 70, source: 'coach', date: '2026-10-10' }]), 1, 'unknown player ignored');
  const after = (await repo.getPlayer('4'))!;
  assert.equal(after.attributes.physical, 70); assert.equal(after.evidence.coach, true);
  assert.equal(after.dataSource, 'ai', 'profile label stays at its weakest source');
  assert.equal(after.attributes.shooting, before.attributes.shooting, 'other attributes untouched');
  assert.equal(await repo.saveStats(new Map([['5', { matches: 3, goals: undefined, savePct: 93.4 }], ['999', { matches: 1 }]])), 1);
  const g = (await repo.getPlayer('5'))!;
  assert.equal(g.stats.savePct, 93.4); assert.equal(g.stats.matches, 3); assert.equal(g.stats.shutouts, (await new LocalRepository().getPlayer('5'))!.stats.shutouts);
  assert.deepEqual(mergeStats({ matches: 5, goals: 2 }, { matches: 6, goals: undefined }), { matches: 6, goals: 2 });
  assert.equal(applyMeasurements(before as any, []), before as any);
  console.log('repository tests passed');
})();

import { hashPassword, verifyPassword, signToken, readToken } from '../src/lib/token';
(async () => {
  const h = await hashPassword('correct horse battery');
  assert.ok(await verifyPassword('correct horse battery', h)); assert.ok(!(await verifyPassword('wrong', h))); assert.ok(h !== (await hashPassword('correct horse battery')), 'salted');
  const sec = 'x'.repeat(32), t0 = 1_700_000_000_000, tok = signToken('u1', sec, 60, t0);
  assert.equal(readToken(tok, sec, t0 + 30_000), 'u1'); assert.equal(readToken(tok, sec, t0 + 61_000), null, 'expired');
  assert.equal(readToken(tok, 'y'.repeat(32), t0), null, 'wrong secret'); assert.equal(readToken(tok.slice(0, -2) + 'AA', sec, t0), null, 'tampered');
  assert.equal(readToken(undefined, sec), null);
  console.log('auth tests passed');
})();

(async () => {
  const repo = new LocalRepository();
  const id = await repo.createPlayer({ name: 'Test Player', ageCategory: 'U14', position: 'D', orgId: 'astana-frost', ownerId: 'u1', createdById: 'c1', consentBy: 'Parent' });
  assert.ok(id); assert.equal(await repo.createPlayer({ name: 'X', ageCategory: 'U14', position: 'D', orgId: 'nope', ownerId: null, createdById: 'c1', consentBy: 'A' }), null);
  const p = (await repo.getPlayer(id!))!;
  assert.equal(p.ovr, null, 'no data: no rating, not 0'); assert.equal(p.preliminary, true); assert.equal(p.isDemo, false); assert.equal(p.dataSource, 'unverified'); assert.ok(p.consentAt);
  assert.equal((await repo.findByOwner('u1'))!.id, id); assert.equal(await repo.findByOwner('u2'), null);
  await repo.saveMeasurements([{ playerId: id!, attr: 'defence', value: 66, source: 'coach', date: '2026-10-10' }]);
  assert.equal((await repo.getPlayer(id!))!.ovr, 66);
  console.log('registration tests passed');
})();

import { users } from '../src/lib/users';
(async () => {
  assert.ok(await users.create({ email: 'c@x.kz', name: 'C', role: 'coach', approved: false, passwordHash: 'x' }));
  const c = (await users.byEmail('c@x.kz'))!; assert.equal(c.approved, false);
  await users.setApproved(c.id, true); assert.equal((await users.byId(c.id))!.approved, true);
  assert.equal((await users.list()).length >= 1, true);
  console.log('approval tests passed');
})();

import { mayEnterData, mayScout } from '../src/lib/roles';
(() => {
  assert.equal(mayEnterData('coach', true), true); assert.equal(mayEnterData('coach', false), false);
  for (const r of ['scout', 'player', 'club'] as const) assert.equal(mayEnterData(r, true), false, `${r} cannot enter data`);
  assert.equal(mayScout('scout', true), true); assert.equal(mayScout('scout', false), false);
  for (const r of ['coach', 'player', 'club'] as const) assert.equal(mayScout(r, true), false, `${r} cannot use scouting`);
  assert.equal(mayEnterData('admin', false) && mayScout('admin', false), true);
  console.log('role tests passed');
})();
