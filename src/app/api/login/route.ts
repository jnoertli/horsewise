import { NextResponse } from 'next/server';
import { one } from '@/lib/db';
import { checkPassword, sign, COOKIE, cookieOpts } from '@/lib/auth';
import { bad, body } from '@/lib/api';
export async function POST(req: Request) {
  try {
    const b = await body(req); const email = String(b.email || '').trim().toLowerCase();
    const u = await one<{ id: number; pw_hash: string }>('SELECT id,pw_hash FROM users WHERE email=$1', [email]);
    if (!u || !checkPassword(String(b.password || ''), u.pw_hash)) return bad('Email or password is not right.', 401);
    const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, await sign(u.id), cookieOpts); return res;
  } catch (e: any) { console.error('login', e); return bad('The server cannot reach its database. Check DATABASE_URL.', 500); }
}
