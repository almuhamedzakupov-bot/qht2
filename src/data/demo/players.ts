import type { AgeCategory, Attributes, DataSource, Player, Position } from '@/types';
import { attrKeys, computeOvr } from '@/lib/rating';
import { DEMO_ORGS } from './organizations';

const AGES: AgeCategory[] = ['U12', 'U14', 'U16', 'U18', 'U20'];
const PERIODS = ['2025-09', '2025-12', '2026-03', '2026-06', '2026-09'];

// name, age, position, org, attributes (null = not measured), source, evidence (t=tests c=coach a=AI m=matches), coach rating
type Row = [string, AgeCategory, Position, string, (number | null)[], DataSource, string, number | null];

// ALL FICTIONAL. Not real athletes.
const ROWS: Row[] = [
  ['Alikhan Serikov', 'U18', 'C', 'astana-frost', [78, 82, 80, 76, 79, 60, 70], 'verified', 'tcam', 8],
  ['Dias Nurlanov', 'U16', 'LW', 'altai-ice', [80, 77, 74, 68, 70, 55, 66], 'coach', 'tcm', 7],
  ['Timur Bekov', 'U18', 'D', 'karaganda-steel', [60, 74, 62, 70, 76, 82, 80], 'verified', 'tcam', 8],
  ['Arman Kasymov', 'U14', 'RW', 'almaty-wolves', [70, 72, 71, 65, 64, 50, null], 'ai', 'a', null],
  ['Nurzhan Abdrakhmanov', 'U20', 'G', 'pavlodar-hawks', [81, 78, 84, 72, 60, 76, 79], 'verified', 'tcam', 9],
  ['Yerlan Tulegenov', 'U12', 'C', 'astana-frost', [62, 66, 64, 60, 58, 45, null], 'unverified', 'm', null],
  ['Madi Zhaksylykov', 'U16', 'D', 'almaty-wolves', [55, 68, 58, 64, 66, 72, 70], 'coach', 'tc', 6],
  ['Ruslan Omarov', 'U18', 'RW', 'altai-ice', [84, 80, 75, 70, 72, 58, 68], 'ai', 'am', null],
  ['Bauyrzhan Sadykov', 'U16', 'G', 'karaganda-steel', [72, 70, 75, 66, 55, 68, null], 'unverified', 'm', null],
  ['Sanzhar Mukhanov', 'U20', 'LW', 'pavlodar-hawks', [76, 79, 77, 74, 73, 62, 72], 'verified', 'tcam', 8],
  ['Alibek Dosmailov', 'U14', 'D', 'shymkent-foxes', [58, 66, 60, 63, 62, 68, 64], 'coach', 'tc', 6],
  ['Daniyar Yessenov', 'U12', 'G', 'shymkent-foxes', [60, 62, 66, 58, 45, 55, null], 'ai', 'a', null],
];

export const DEMO_PLAYERS: Player[] = ROWS.map(([name, age, pos, orgId, a, dataSource, ev, coachRating], i) => {
  const id = String(i + 1);
  const attributes = Object.fromEntries(attrKeys(pos).map((k, j) => [k, a[j]])) as Attributes;
  const ovr = computeOvr(pos, attributes) ?? 60;
  const ai = AGES.indexOf(age);
  const sk = a[1] ?? 60;
  const matches = 18 + i * 2;
  const goals = Math.round((matches * (ovr - 45)) / 90 * (pos === 'D' ? 0.4 : 1));
  const assists = Math.round((matches * (ovr - 40)) / 80 * (pos === 'D' ? 0.8 : 0.7));
  return {
    id, name, nationality: 'KZ', ageCategory: age, position: pos, orgId,
    city: DEMO_ORGS.find((o) => o.id === orgId)?.city ?? '',
    attributes, dataSource,
    evidence: { tests: ev.includes('t'), coach: ev.includes('c'), ai: ev.includes('a'), matches: ev.includes('m') },
    physical: {
      heightCm: 146 + ai * 8 + (i % 6), weightKg: 40 + ai * 9 + (i % 5),
      speedKmh: +(20 + sk / 7).toFixed(1), accelerationS: +(5.2 - sk / 40).toFixed(2),
      agility: sk - 3 + (i % 6), endurance: (a[6] ?? sk) - 2 + (i % 4), shotPowerKmh: Math.round(60 + (a[0] ?? 60) / 2),
    },
    stats: pos === 'G'
      ? { matches, savePct: +(88 + ovr / 12).toFixed(1), gaa: +(3.2 - ovr / 40).toFixed(2), shutouts: Math.max(0, Math.round((ovr - 60) / 6)) }
      : { matches, goals, assists, plusMinus: Math.round((ovr - 65) / 4), shots: Math.round(goals * 6 + matches * 1.5) },
    ratingHistory: [-9, -6, -4, -2, 0].map((d, k) => ({ period: PERIODS[k], ovr: k === 4 ? ovr : ovr + d - (i % 3) })),
    coachRating, isDemo: true,
  };
});
