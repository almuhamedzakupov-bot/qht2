'use server';
import { redirect } from 'next/navigation';
import { authSecret, endSession, startSession } from '@/lib/auth';
import { bootstrapAdmin, users } from '@/lib/users';
import { verifyPassword } from '@/lib/token';
import { isLocale } from '@/i18n/config';

export interface SignInState { code: 'bad' | 'not_configured' | 'locked' | null }

// Simple per-instance brake against password guessing: 5 failures per email per 15 minutes.
const fails = new Map<string, { n: number; until: number }>();

export async function signIn(_: SignInState, f: FormData): Promise<SignInState> {
  if (!authSecret()) return { code: 'not_configured' };
  const email = String(f.get('email') ?? '').trim().toLowerCase(), pw = String(f.get('password') ?? ''), lang = String(f.get('lang') ?? 'ru');
  const rec = fails.get(email);
  if (rec && rec.n >= 5 && rec.until > Date.now()) return { code: 'locked' };
  await bootstrapAdmin();
  const u = await users.byEmail(email);
  // Verify even for unknown emails is skipped intentionally; same message either way.
  if (!u || !(await verifyPassword(pw, u.passwordHash))) {
    fails.set(email, { n: (rec && rec.until > Date.now() ? rec.n : 0) + 1, until: Date.now() + 15 * 60_000 });
    return { code: 'bad' };
  }
  fails.delete(email);
  startSession(u.id);
  redirect(`/${isLocale(lang) ? lang : 'ru'}`);
}

export async function signOut(f: FormData) {
  endSession();
  const lang = String(f.get('lang') ?? 'ru');
  redirect(`/${isLocale(lang) ? lang : 'ru'}`);
}
