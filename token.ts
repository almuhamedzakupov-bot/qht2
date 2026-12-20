import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

export { ROLES, WRITERS, type Role } from './roles';

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  return `s1$${salt.toString('hex')}$${(await scrypt(pw, salt, 64)).toString('hex')}`;
}
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [v, s, h] = stored.split('$');
  if (v !== 's1' || !s || !h) return false;
  const want = Buffer.from(h, 'hex'), got = await scrypt(pw, Buffer.from(s, 'hex'), 64);
  return want.length === got.length && timingSafeEqual(want, got);
}

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const mac = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('base64url');

/** Signed, expiring session token: base64url(json).hmac. Holds only the user id; role is re-read from the store. */
export function signToken(userId: string, secret: string, ttlSec = 7 * 86400, now = Date.now()): string {
  const body = b64(JSON.stringify({ id: userId, exp: Math.floor(now / 1000) + ttlSec }));
  return `${body}.${mac(body, secret)}`;
}
export function readToken(token: string | undefined, secret: string, now = Date.now()): string | null {
  const [body, sig] = (token ?? '').split('.');
  if (!body || !sig) return null;
  const want = Buffer.from(mac(body, secret)), got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const d = JSON.parse(Buffer.from(body, 'base64url').toString());
    return typeof d.id === 'string' && d.exp * 1000 > now ? d.id : null;
  } catch { return null; }
}
