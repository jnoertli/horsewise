import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { bad, body, needUser } from '@/lib/api';
import { answer, logIncident, recentVetAlert } from '@/lib/ask';
export async function POST(req: Request) {
  const u = await needUser(); if (!u) return bad('Please log in.', 401);
  const b = await body(req); const text = String(b.text || '').trim().slice(0, 500); if (!text) return bad('Type a question first.');
  const horse = await one<any>('SELECT * FROM horses WHERE id=$1 AND user_id=$2', [Number(b.horseId), u.id]); if (!horse) return bad('Unknown horse.', 404);
  await q("INSERT INTO messages(horse_id,role,text) VALUES($1,'user',$2)", [horse.id, text]);
  const paused = await recentVetAlert(horse.id);
  const a = await answer(horse, text, paused);
  if (a.redFlag) { await logIncident(u.id, horse.id, 'ask', a.redFlag); return NextResponse.json({ redFlag: a.redFlag }); }
  await q("INSERT INTO messages(horse_id,role,text,sources,product_id) VALUES($1,'ai',$2,$3,$4)", [horse.id, a.text, JSON.stringify(a.sources), a.productId]);
  return NextResponse.json({ ok: true });
}
