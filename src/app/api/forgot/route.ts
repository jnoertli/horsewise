import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { one, q } from '@/lib/db';
import { bad, body } from '@/lib/api';
import { mailConfigured, sendMail } from '@/lib/mail';
// Always answers the same way, so nobody can find out which emails have an account.
export async function POST(req: Request) {
  try {
    if (!mailConfigured()) return bad('Das Zurücksetzen per E-Mail ist noch nicht eingerichtet. Bitte melde dich beim Betreiber.', 503);
    const email = String((await body(req)).email || '').trim().toLowerCase();
    const u = /^\S+@\S+\.\S+$/.test(email) ? await one<{ id: number }>('SELECT id FROM users WHERE email=$1', [email]) : null;
    if (u && !(await one("SELECT 1 FROM password_resets WHERE user_id=$1 AND created_at > now() - interval '60 seconds'", [u.id]))) {
      const token = randomBytes(32).toString('hex');
      await q("INSERT INTO password_resets(token_hash,user_id,expires_at) VALUES($1,$2,now() + interval '60 minutes')", [createHash('sha256').update(token).digest('hex'), u.id]);
      const h = req.headers; const base = process.env.APP_URL || `${h.get('x-forwarded-proto') || 'https'}://${h.get('x-forwarded-host') || h.get('host')}`;
      await sendMail(email, 'Passwort zurücksetzen · The Equinsider', `Hoi\n\nMit diesem Link wählst du ein neues Passwort. Er gilt 60 Minuten und nur einmal:\n\n${base}/reset?token=${token}\n\nHast du das nicht angefordert, ignoriere diese Mail. Dein Passwort bleibt dann, wie es ist.\n\nThe Equinsider`);
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) { console.error('forgot', e); return bad('Etwas ist schiefgelaufen. Bitte versuch es nochmals.', 500); }
}
