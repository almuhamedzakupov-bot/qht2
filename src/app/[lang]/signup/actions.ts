'use server';
import { redirect } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { authSecret, startSession } from '@/lib/auth';
import { NEEDS_APPROVAL, SELF_ROLES, type Role } from '@/lib/roles';
import { hashPassword } from '@/lib/token';
import { users } from '@/lib/users';

export interface SignUpState { code: 'invalid' | 'weak' | 'exists' | 'not_configured' | 'busy' | null }

// Per-instance brake against mass sign-ups: 30 accounts per hour.
const recent: number[] = [];

export async function signUp(_: SignUpState, f: FormData): Promise<SignUpState> {
  if (!authSecret()) return { code: 'not_configured' };
  if (f.get('website')) return { code: 'invalid' }; // honeypot field, hidden from people
  const email = String(f.get('email') ?? '').trim().toLowerCase(), name = String(f.get('name') ?? '').trim().slice(0, 80);
  const role = String(f.get('role') ?? '') as Role, pw = String(f.get('password') ?? ''), lang = String(f.get('lang') ?? 'ru');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !SELF_ROLES.includes(role)) return { code: 'invalid' };
  if (pw.length < 10) return { code: 'weak' };
  const now = Date.now();
  while (recent.length && recent[0] < now - 3_600_000) recent.shift();
  if (recent.length >= 30) return { code: 'busy' };
  const approved = !NEEDS_APPROVAL.includes(role);
  if (!(await users.create({ email, name, role, approved, passwordHash: await hashPassword(pw) }))) return { code: 'exists' };
  recent.push(now);
  const u = await users.byEmail(email);
  if (u) startSession(u.id);
  redirect(`/${isLocale(lang) ? lang : 'ru'}${approved ? '' : '/data'}`);
}
