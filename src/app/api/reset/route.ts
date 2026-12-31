import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { one, q } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { bad, body } from '@/lib/api';
export async function POST(req: Request) {
  try {
    const b = await body(req); const pw = String(b.password || '');
    if (pw.length < 8) return bad('Das Passwort braucht mindestens 8 Zeichen.');
    const th = createHash('sha256').update(String(b.token || '')).digest('hex');
    const r = await one<{ user_id: number }>('UPDATE password_resets SET used=true WHERE token_hash=$1 AND NOT used AND expires_at > now() RETURNING user_id', [th]);
    if (!r) return bad('Dieser Link ist abgelaufen oder wurde schon benutzt. Fordere einen neuen an.', 410);
    await q('UPDATE users SET pw_hash=$1 WHERE id=$2', [hashPassword(pw), r.user_id]);
    await q('UPDATE password_resets SET used=true WHERE user_id=$1', [r.user_id]);
    return NextResponse.json({ ok: true });
  } catch (e: any) { console.error('reset', e); return bad('Etwas ist schiefgelaufen. Bitte versuch es nochmals.', 500); }
}
