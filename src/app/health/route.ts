import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() { try { await q('SELECT 1'); return NextResponse.json({ ok: true, db: true }); } catch (e: any) { return NextResponse.json({ ok: false, db: false, error: String(e.message).slice(0, 120) }, { status: 503 }); } }
