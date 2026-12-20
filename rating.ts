import type { AttrKey, Attributes, Player, PlayerView, Position } from '@/types';

export const SKATER_ATTRS = ['shooting', 'skating', 'puckControl', 'passing', 'hockeyIQ', 'defence', 'physical'] as const;
export const GOALIE_ATTRS = ['shotStopping', 'positioning', 'reaction', 'reboundControl', 'stickHandling', 'gameReading', 'composure'] as const;
export const attrKeys = (p: Position): readonly AttrKey[] => (p === 'G' ? GOALIE_ATTRS : SKATER_ATTRS);

// Position-specific weights, same order as the attribute lists above.
const WEIGHTS: Record<Position, number[]> = {
  C: [1, 1, 1.2, 1.2, 1.2, 0.6, 0.8],
  LW: [1.4, 1.2, 1.1, 0.9, 0.9, 0.4, 0.7],
  RW: [1.4, 1.2, 1.1, 0.9, 0.9, 0.4, 0.7],
  D: [0.6, 1, 0.7, 1, 1, 1.5, 1.3],
  G: [1.2, 1.1, 1.2, 1, 0.5, 1, 1],
};

/** Weighted mean of the attributes that exist. Missing values are skipped, never counted as zero. */
export function computeOvr(position: Position, attrs: Attributes): number | null {
  let sum = 0, w = 0;
  attrKeys(position).forEach((k, i) => {
    const v = attrs[k];
    if (typeof v === 'number') { sum += v * WEIGHTS[position][i]; w += WEIGHTS[position][i]; }
  });
  return w ? Math.round(sum / w) : null;
}

export const missingCount = (position: Position, attrs: Attributes) =>
  attrKeys(position).filter((k) => typeof attrs[k] !== 'number').length;

/** Data confidence (0–99): how reliable the inputs are. Independent from player ability. */
export function computeConfidence(p: Pick<Player, 'position' | 'attributes' | 'evidence' | 'dataSource'>): number {
  const e = p.evidence;
  let c = 15 + (e.tests ? 20 : 0) + (e.coach ? 20 : 0) + (e.ai ? 10 : 0) + (e.matches ? 15 : 0) + (p.dataSource === 'verified' ? 20 : 0);
  c -= missingCount(p.position, p.attributes) * 8;
  return Math.max(5, Math.min(99, c));
}

export function enrich(p: Player, orgName: string): PlayerView {
  const confidence = computeConfidence(p);
  const present = attrKeys(p.position).length - missingCount(p.position, p.attributes);
  return { ...p, ovr: computeOvr(p.position, p.attributes), confidence, preliminary: confidence < 60 || present < 5, orgName };
}
