import { hashPassword } from './token';
import type { Role } from './roles';

export interface UserRow { id: string; email: string; name: string; role: Role; approved: boolean; passwordHash: string }
export interface UserStore {
  byEmail(email: string): Promise<UserRow | null>;
  byId(id: string): Promise<UserRow | null>;
  /** false if the email is already taken */
  create(u: Omit<UserRow, 'id'>): Promise<boolean>;
  list(): Promise<UserRow[]>;
  setApproved(id: string, approved: boolean): Promise<void>;
}

type Store = { map: Map<string, UserRow> };
const g = globalThis as unknown as { __qhtUsers?: Store };
const mem: Store = (g.__qhtUsers ??= { map: new Map() });

class LocalUsers implements UserStore {
  async byEmail(email: string) { return [...mem.map.values()].find((u) => u.email === email) ?? null; }
  async byId(id: string) { return mem.map.get(id) ?? null; }
  async create(u: Omit<UserRow, 'id'>) {
    if (await this.byEmail(u.email)) return false;
    const id = crypto.randomUUID(); mem.map.set(id, { ...u, id }); return true;
  }
  async list() { return [...mem.map.values()]; }
  async setApproved(id: string, approved: boolean) { const x = mem.map.get(id); if (x) x.approved = approved; }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let client: any;
async function db() {
  if (!client) { const { PrismaClient } = await import('@prisma/client'); client = new PrismaClient(); }
  return client;
}
class PrismaUsers implements UserStore {
  async byEmail(email: string) { return (await db()).user.findUnique({ where: { email } }); }
  async byId(id: string) { return (await db()).user.findUnique({ where: { id } }); }
  async create(u: Omit<UserRow, 'id'>) {
    try { await (await db()).user.create({ data: u }); return true; } catch (e: any) { if (e?.code === 'P2002') return false; throw e; }
  }
  async list() { return (await db()).user.findMany({ orderBy: { createdAt: 'desc' } }); }
  async setApproved(id: string, approved: boolean) { await (await db()).user.update({ where: { id }, data: { approved } }); }
}

export const users: UserStore = process.env.DATA_SOURCE === 'postgres' ? new PrismaUsers() : new LocalUsers();

let booted = false;
/** First admin comes from ADMIN_EMAIL + ADMIN_PASSWORD. Created once if that email does not exist yet. */
export async function bootstrapAdmin() {
  if (booted) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  try {
    if (email && pw && pw.length >= 10) await users.create({ email, name: 'Admin', role: 'admin', approved: true, passwordHash: await hashPassword(pw) });
    booted = true;
  } catch (e) { console.error('bootstrapAdmin failed', e); } // never take the site down; retried on the next request
}
