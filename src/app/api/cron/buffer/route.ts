import { NextResponse } from 'next/server'; import { timingSafeEqual } from 'node:crypto';
 import { syncBuffer } from '@/lib/buffer';
export const dynamic = 'force-dynamic';
// Für einen Railway-Cron (oder einen anderen Zeitplan): POST mit "Authorization: Bearer <CRON_SECRET>". Ohne CRON_SECRET ist der Weg aus.
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET || ''; const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(secret), b = Buffer.from(got);
  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: 'Kein Zugriff.' }, { status: 403 });
  const r = await syncBuffer(); return NextResponse.json({ ...r, ok: !r.error });
}
