// Browser-safe (no Node imports): used by client components.
export const ROLES = ['admin', 'coach', 'scout', 'club', 'player'] as const;
export type Role = (typeof ROLES)[number];
/** Roles allowed to enter measurements and import protocols. */
export const WRITERS: readonly Role[] = ['admin', 'coach'];
/** Roles that may use the Scouting Center (search lists, compare, watchlist). */
export const SCOUTS: readonly Role[] = ['admin', 'scout'];
/** Coach (or admin): register players and enter their data. Needs approval, except admin. */
export const mayEnterData = (role: Role, approved: boolean) => role === 'admin' || (approved && WRITERS.includes(role));
/** Scout (or admin): Scouting Center, compare, watchlist. */
export const mayScout = (role: Role, approved: boolean) => role === 'admin' || (approved && SCOUTS.includes(role));

/** Roles anyone may pick when creating an account (admin is never self-service). */
export const SELF_ROLES: readonly Role[] = ['player', 'coach', 'scout', 'club'];
/** These roles can enter data only after an administrator approves the account. */
export const NEEDS_APPROVAL: readonly Role[] = ['coach', 'scout'];
