// Browser-safe (no Node imports): used by client components.
export const ROLES = ['admin', 'coach', 'scout', 'club', 'player'] as const;
export type Role = (typeof ROLES)[number];
/** Roles allowed to enter measurements and import protocols. */
export const WRITERS: readonly Role[] = ['admin', 'coach', 'scout'];
