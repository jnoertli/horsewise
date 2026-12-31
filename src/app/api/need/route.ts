import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { bad, body, needUser } from '@/lib/api';
export async function POST(req: Request) {
  const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
  const b = await body(req); const st = String(b.status);
  if (!['solved', 'dismissed', 'open'].includes(st)) return bad('Unbekannter Status.');
  const n = await one('SELECT n.id FROM needs n JOIN horses h ON h.id=n.horse_id WHERE n.id=$1 AND h.user_id=$2', [Number(b.needId), u.id]); if (!n) return bad('Unbekanntes Anliegen.', 404);
  await q('UPDATE needs SET status=$2 WHERE id=$1', [Number(b.needId), st]); return NextResponse.json({ ok: true });
}
