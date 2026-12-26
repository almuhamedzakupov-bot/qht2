import { cookies } from 'next/headers';
import { users, bootstrapAdmin } from './users';
import { readToken, signToken } from './token';
import { mayEnterData, mayScout, type Role } from './roles';

export const COOKIE = 'qht_session';
export interface SessionUser { id: string; name: string; role: Role; approved: boolean }

/** Needs AUTH_SECRET (32+ characters). Without it, sign-in is switched off. */
export const authSecret = () => (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32 ? process.env.AUTH_SECRET : null);

export function startSession(userId: string): boolean {
  const secret = authSecret();
  if (!secret) return false;
  cookies().set(COOKIE, signToken(userId, secret), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 86400 });
  return true;
}
export const endSession = () => cookies().delete(COOKIE);

export async function getSession(): Promise<SessionUser | null> {
  const secret = authSecret();
  if (!secret) return null;
  const id = readToken(cookies().get(COOKIE)?.value, secret);
  if (!id) return null;
  await bootstrapAdmin();
  const u = await users.byId(id); // role is read fresh: removing or changing a user takes effect at once
  return u ? { id: u.id, name: u.name, role: u.role, approved: u.role === 'admin' || u.approved } : null;
}
export const canWrite = (s: SessionUser | null) => !!s && mayEnterData(s.role, s.approved);
export const canScout = (s: SessionUser | null) => !!s && mayScout(s.role, s.approved);
/** Admin edits anyone; coaches and scouts only the players they registered themselves. */
export const canEditPlayer = (s: SessionUser | null, p: { createdById?: string | null }) => canWrite(s) && (s!.role === 'admin' || p.createdById === s!.id);
