import type { PlayerFilters, PlayerView } from '@/types';

export function filterPlayers(list: PlayerView[], f: PlayerFilters): PlayerView[] {
  const q = f.q?.trim().toLowerCase();
  return list
    .filter((p) =>
      (!q || p.name.toLowerCase().includes(q)) &&
      (!f.age || p.ageCategory === f.age) &&
      (!f.position || p.position === f.position) &&
      (!f.city || p.city === f.city) &&
      (!f.orgId || p.orgId === f.orgId) &&
      (!f.status || (f.status === 'preliminary' ? p.preliminary : !p.preliminary && p.dataSource === 'verified')) &&
      (!f.minOvr || (p.ovr !== null && p.ovr >= f.minOvr)) &&
      (!f.maxOvr || (p.ovr !== null && p.ovr <= f.maxOvr)),
    )
    .sort((a, b) => (b.ovr ?? -1) - (a.ovr ?? -1));
}
