import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { body, needUser } from '@/lib/api';
export async function POST(req: Request) { const u = await needUser(); const b = await body(req); if (u && b.productId) await q('INSERT INTO click_log(user_id,product_id) VALUES($1,$2)', [u.id, String(b.productId)]); return NextResponse.json({ ok: true }); }
