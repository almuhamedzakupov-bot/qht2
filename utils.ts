import type { Position } from '@/types';

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const initials = (n: string) => n.split(' ').map((x) => x[0]).join('');
export const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => typeof x === 'number');
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
};

export type Role = 'C' | 'W' | 'D' | 'G';
export const roleOf = (p: Position): Role => (p === 'LW' || p === 'RW' ? 'W' : p);

// Full class names so Tailwind can see them.
export const ROLE_STYLE: Record<Role, { text: string; border: string; bar: string }> = {
  C: { text: 'text-accent', border: 'border-accent', bar: 'bg-accent' },
  W: { text: 'text-sky-400', border: 'border-sky-400', bar: 'bg-sky-400' },
  D: { text: 'text-violet-400', border: 'border-violet-400', bar: 'bg-violet-400' },
  G: { text: 'text-amber-300', border: 'border-amber-300', bar: 'bg-amber-300' },
};
