import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth'; import { isAdminEmail } from '@/lib/admin'; import { q, one } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  const u = await currentUser(); if (!u || !isAdminEmail(u.email)) return NextResponse.json({ error: 'Kein Zugriff.' }, { status: 403 });
  const b = await req.json().catch(() => ({})); const id = String(b.id || ''); const it = await one<{ id: string; sources: { url: string; title: string }[]; kind: string; video_url: string | null }>("SELECT id,sources,kind,video_url FROM content_items WHERE id=$1 AND source='buffer'", [id]);
  if (!it) return NextResponse.json({ error: 'Beitrag nicht gefunden.' }, { status: 404 });
  switch (b.action) {
    case 'publish':
      if (!it.sources?.length) return NextResponse.json({ error: 'Keine Quellen in der Caption. Ergänze in Buffer eine Zeile «Quellen:» und lade neu.' }, { status: 422 });
      await q('UPDATE content_items SET published=true, archived=false, edited=true, upstream_changed=false WHERE id=$1', [id]); break;
    case 'unpublish': await q('UPDATE content_items SET published=false, edited=true WHERE id=$1', [id]); break;
    case 'archive': await q('UPDATE content_items SET archived=true, published=false, edited=true WHERE id=$1', [id]); break;
    case 'restore': await q('UPDATE content_items SET archived=false WHERE id=$1', [id]); break;
    case 'reviewed': await q('UPDATE content_items SET reviewed=$2, edited=true WHERE id=$1', [id, !!b.value]); break;
    case 'ai': await q('UPDATE content_items SET ai_assisted=$2, edited=true WHERE id=$1', [id, !!b.value]); break;
    case 'ack': await q('UPDATE content_items SET upstream_changed=false WHERE id=$1', [id]); break;
    default: return NextResponse.json({ error: 'Unbekannte Aktion.' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
