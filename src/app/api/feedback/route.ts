import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { bad, body, needUser } from '@/lib/api';
export async function POST(req: Request) {
  const u = await needUser(); if (!u) return bad('Please log in.', 401);
  const b = await body(req); const kind = String(b.kind);
  if (!['not_relevant', 'already_solved', 'helpful'].includes(kind)) return bad('Unknown feedback.');
  const h = await one('SELECT id FROM horses WHERE id=$1 AND user_id=$2', [Number(b.horseId), u.id]); if (!h) return bad('Unknown horse.', 404);
  await q('INSERT INTO feedback(user_id,horse_id,item_id,kind) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING', [u.id, Number(b.horseId), String(b.itemId), kind]);
  return NextResponse.json({ ok: true });
}
