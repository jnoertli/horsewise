import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth'; import { isAdminEmail } from '@/lib/admin'; import { syncBuffer } from '@/lib/buffer';
export const dynamic = 'force-dynamic';
export async function POST() {
  const u = await currentUser(); if (!u || !isAdminEmail(u.email)) return NextResponse.json({ error: 'Kein Zugriff.' }, { status: 403 });
  return NextResponse.json(await syncBuffer());
}
