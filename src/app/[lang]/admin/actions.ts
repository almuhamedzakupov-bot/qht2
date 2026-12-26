'use server';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';
import { hashPassword } from '@/lib/token';
import { ROLES, type Role } from '@/lib/roles';
import { users } from '@/lib/users';

export interface AdminState { code: 'ok' | 'forbidden' | 'invalid' | 'weak' | 'exists' | null }

export async function createUser(_: AdminState, f: FormData): Promise<AdminState> {
  const s = await getSession();
  if (!s || s.role !== 'admin') return { code: 'forbidden' };
  const email = String(f.get('email') ?? '').trim().toLowerCase(), name = String(f.get('name') ?? '').trim().slice(0, 80);
  const role = String(f.get('role') ?? '') as Role, pw = String(f.get('password') ?? '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !ROLES.includes(role)) return { code: 'invalid' };
  if (pw.length < 10) return { code: 'weak' };
  return { code: (await users.create({ email, name, role, approved: true, passwordHash: await hashPassword(pw) })) ? 'ok' : 'exists' };
}

export async function setApproval(f: FormData) {
  const s = await getSession();
  if (!s || s.role !== 'admin') return;
  await users.setApproved(String(f.get('id') ?? ''), f.get('approve') === '1');
  revalidatePath('/', 'layout');
}
