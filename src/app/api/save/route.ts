import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { bad, body, needUser } from '@/lib/api';
export async function POST(req: Request) {
  const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
  const b = await body(req); const hid = Number(b.horseId);
  if (!(await one('SELECT id FROM horses WHERE id=$1 AND user_id=$2', [hid, u.id]))) return bad('Unbekanntes Pferd.', 404);
  if (b.on) await q("INSERT INTO feedback(user_id,horse_id,item_id,kind) VALUES($1,$2,$3,'saved') ON CONFLICT DO NOTHING", [u.id, hid, String(b.itemId)]);
  else await q("DELETE FROM feedback WHERE horse_id=$1 AND item_id=$2 AND kind='saved'", [hid, String(b.itemId)]);
  return NextResponse.json({ ok: true });
}
