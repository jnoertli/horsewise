import { NextResponse } from 'next/server';
import { currentUser } from './auth';
export const bad = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });
export async function needUser() { const u = await currentUser(); return u; }
export async function body(req: Request): Promise<any> { try { return await req.json(); } catch { return {}; } }
