import { NextResponse } from 'next/server';
import { one } from '@/lib/db';
import { hashPassword, sign, COOKIE, cookieOpts } from '@/lib/auth';
import { bad, body } from '@/lib/api';
export async function POST(req: Request) {
  try {
    const b = await body(req); const email = String(b.email || '').trim().toLowerCase(); const pw = String(b.password || '');
    if (!/^\S+@\S+\.\S+$/.test(email)) return bad('Bitte gib eine gültige E-Mail-Adresse ein.');
    if (pw.length < 8) return bad('Das Passwort braucht mindestens 8 Zeichen.');
    if (b.age18 !== true) return bad('Bitte bestätige, dass du mindestens 18 Jahre alt bist.');
    if (await one('SELECT 1 FROM users WHERE email=$1', [email])) return bad('Mit dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.', 409);
    const u = await one<{ id: number }>('INSERT INTO users(email,pw_hash) VALUES($1,$2) RETURNING id', [email, hashPassword(pw)]);
    const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, await sign(u!.id), cookieOpts); return res;
  } catch (e: any) { console.error('signup', e); return bad(e.message?.includes('DATABASE_URL') ? 'Der Server erreicht seine Datenbank nicht. Prüfe DATABASE_URL.' : `Etwas ist schiefgelaufen (${String(e.code || e.message).slice(0, 80)}). Bitte versuch es nochmals.`, 500); }
}
