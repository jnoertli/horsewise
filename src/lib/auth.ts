import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { one } from './db';
let secretCache: string | null = null;
async function secret() { if (!secretCache) secretCache = (await one<{ value: string }>("SELECT value FROM settings WHERE key='session_secret'"))?.value || 'dev-secret'; return secretCache; }
export function hashPassword(pw: string) { const salt = randomBytes(16).toString('hex'); return salt + ':' + scryptSync(pw, salt, 32).toString('hex'); }
export function checkPassword(pw: string, stored: string) {
  const [salt, h] = stored.split(':'); if (!salt || !h) return false;
  const a = Buffer.from(scryptSync(pw, salt, 32).toString('hex')); const b = Buffer.from(h); return a.length === b.length && timingSafeEqual(a, b);
}
export async function sign(userId: number) { const p = String(userId); return p + '.' + createHmac('sha256', await secret()).update(p).digest('hex'); }
export async function verify(tok: string | undefined) {
  if (!tok) return null; const [p, mac] = tok.split('.'); if (!p || !mac) return null;
  const ok = createHmac('sha256', await secret()).update(p).digest('hex'); if (ok.length !== mac.length || !timingSafeEqual(Buffer.from(ok), Buffer.from(mac))) return null; return Number(p);
}
export const COOKIE = 'hw_session';
export const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 60 };
export type User = { id: number; email: string; name: string | null; level: string | null; onboarded: boolean };
export async function currentUser(): Promise<User | null> {
  const id = await verify(cookies().get(COOKIE)?.value); if (!id) return null;
  return one<User>('SELECT id,email,name,level,onboarded FROM users WHERE id=$1', [id]);
}
