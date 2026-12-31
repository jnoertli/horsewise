import { NextResponse } from 'next/server';
import { one, q } from '@/lib/db';
import { checkPassword, hashPassword } from '@/lib/auth';
import { bad, body, needUser } from '@/lib/api';
export async function POST(req: Request) {
  try {
    const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
    const b = await body(req); const next = String(b.newPassword || '');
    if (next.length < 8) return bad('Das neue Passwort braucht mindestens 8 Zeichen.');
    const row = await one<{ pw_hash: string }>('SELECT pw_hash FROM users WHERE id=$1', [u.id]);
    if (!row || !checkPassword(String(b.oldPassword || ''), row.pw_hash)) return bad('Das aktuelle Passwort stimmt nicht.', 403);
    await q('UPDATE users SET pw_hash=$1 WHERE id=$2', [hashPassword(next), u.id]);
    return NextResponse.json({ ok: true });
  } catch (e: any) { console.error('password', e); return bad('Etwas ist schiefgelaufen. Bitte versuch es nochmals.', 500); }
}
