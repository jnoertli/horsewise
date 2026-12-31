import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { bad, needUser } from '@/lib/api';
import { COOKIE } from '@/lib/auth';
export async function GET() {
  const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
  const horses = await q('SELECT * FROM horses WHERE user_id=$1', [u.id]);
  const needs = await q('SELECT n.* FROM needs n JOIN horses h ON h.id=n.horse_id WHERE h.user_id=$1', [u.id]);
  const feedback = await q('SELECT item_id,kind,horse_id,created_at FROM feedback WHERE user_id=$1', [u.id]);
  const messages = await q('SELECT m.* FROM messages m JOIN horses h ON h.id=m.horse_id WHERE h.user_id=$1', [u.id]);
  return new NextResponse(JSON.stringify({ user: u, horses, needs, feedback, messages }, null, 2), { headers: { 'content-type': 'application/json', 'content-disposition': 'attachment; filename="horsewise-data.json"' } });
}
export async function DELETE() {
  const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
  await q('DELETE FROM users WHERE id=$1', [u.id]); const r = NextResponse.json({ ok: true }); r.cookies.set(COOKIE, '', { path: '/', maxAge: 0 }); return r;
}
