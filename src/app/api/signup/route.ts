import { NextResponse } from 'next/server';
import { one } from '@/lib/db';
import { hashPassword, sign, COOKIE, cookieOpts } from '@/lib/auth';
import { bad, body } from '@/lib/api';
export async function POST(req: Request) {
  try {
    const b = await body(req); const email = String(b.email || '').trim().toLowerCase(); const pw = String(b.password || '');
    if (!/^\S+@\S+\.\S+$/.test(email)) return bad('Please enter a valid email address.');
    if (pw.length < 8) return bad('Password needs at least 8 characters.');
    if (b.age18 !== true) return bad('You need to confirm you are 18 or older.');
    if (await one('SELECT 1 FROM users WHERE email=$1', [email])) return bad('That email already has an account. Log in instead.', 409);
    const u = await one<{ id: number }>('INSERT INTO users(email,pw_hash) VALUES($1,$2) RETURNING id', [email, hashPassword(pw)]);
    const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, await sign(u!.id), cookieOpts); return res;
  } catch (e: any) { console.error('signup', e); return bad(e.message?.includes('DATABASE_URL') ? 'The server cannot reach its database. Check DATABASE_URL.' : `Something went wrong (${String(e.code || e.message).slice(0, 80)}). Please try again.`, 500); }
}
