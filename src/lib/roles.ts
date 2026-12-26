// Browser-safe (no Node imports): used by client components.
export const ROLES = ['admin', 'coach', 'scout', 'club', 'player'] as const;
export type Role = (typeof ROLES)[number];
/** Roles allowed to enter measurements and import protocols. */
export const WRITERS: readonly Role[] = ['admin', 'coach', 'scout'];
/** Roles anyone may pick when creating an account (admin is never self-service). */
export const SELF_ROLES: readonly Role[] = ['player', 'coach', 'scout', 'club'];
/** These roles can enter data only after an administrator approves the account. */
export const NEEDS_APPROVAL: readonly Role[] = ['coach', 'scout'];
