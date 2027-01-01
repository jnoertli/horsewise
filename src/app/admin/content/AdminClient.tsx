'use client';
import { useState } from 'react'; import { useRouter } from 'next/navigation';
type It = { id: string; title: string; topic: string; kind: string; poster_url: string | null; published: boolean; archived: boolean; reviewed: boolean; ai_assisted: boolean; upstream_changed: boolean; buffer_status: string | null; publish_at: string | null; need_keys: string[]; nsrc: number; ext_link: string | null };
const ST: Record<string, string> = { scheduled: 'Geplant', sent: 'Veröffentlicht', draft: 'Entwurf', error: 'Fehler' };
export default function AdminClient({ items, sync, configured }: { items: It[]; sync: any; configured: boolean }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const [show, setShow] = useState<'todo' | 'live' | 'archived'>('todo');
  const act = async (id: string, action: string, value?: boolean) => { setMsg(''); const x = await fetch('/api/admin/item', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, action, value }) }); const j = await x.json().catch(() => ({})); if (!x.ok) setMsg(j.error || 'Fehler'); r.refresh(); };
  const doSync = async () => { setBusy(true); setMsg(''); try { const x = await fetch('/api/admin/buffer', { method: 'POST' }); const j = await x.json(); setMsg(j.error ? 'Fehler: ' + j.error : `Geladen: ${j.fetched} Beiträge (${j.created} neu, ${j.updated} aktualisiert, ${j.changedUpstream} in Buffer geändert).`); } catch { setMsg('Netzwerkfehler.'); } setBusy(false); r.refresh(); };
  const list = items.filter(i => (show === 'archived' ? i.archived : show === 'live' ? i.published && !i.archived : !i.published && !i.archived));
  return <main className="page" style={{ maxWidth: 820 }}>
    <h1>Redaktion: Beiträge aus Buffer</h1>
    <p className="muted">Buffer ist die Quelle. Was du in Buffer planst, landet hier als Entwurf. Erst nach deiner Freigabe erscheint es im Feed.</p>
    {!configured && <div className="card" style={{ borderColor: '#FFD21F' }}><b>Buffer ist noch nicht verbunden.</b> Setze in Railway die Variable <code>BUFFER_API_KEY</code> (Buffer → Settings → API).</div>}
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', margin: '12px 0' }}>
      <button className="btn" style={{ width: 'auto', minHeight: 44, fontSize: 15 }} onClick={doSync} disabled={busy || !configured}>{busy ? 'Lädt…' : 'Jetzt aus Buffer laden'}</button>
      {sync && <span className="small muted">Letzter Abgleich: {new Date(sync.at).toLocaleString('de-CH')}{sync.error ? ' · Fehler: ' + sync.error : ` · Kanäle: ${(sync.channels || []).join(', ')}`}</span>}
    </div>
    {msg && <div role="status" className="card" style={{ margin: '8px 0' }}>{msg}</div>}
    <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>{([['todo', 'Zu prüfen'], ['live', 'Im Feed'], ['archived', 'Archiv']] as const).map(([k, l]) => <button key={k} className={show === k ? 'btn' : 'btn outline'} style={{ width: 'auto', minHeight: 40, fontSize: 14 }} onClick={() => setShow(k)}>{l} ({items.filter(i => (k === 'archived' ? i.archived : k === 'live' ? i.published && !i.archived : !i.published && !i.archived)).length})</button>)}</div>
    {list.length === 0 && <p className="muted">Nichts in dieser Liste.</p>}
    {list.map(i => <div className="card" key={i.id} style={{ display: 'grid', gridTemplateColumns: '72px 1fr', gap: 12, margin: '10px 0' }}>
      <div style={{ width: 72, height: 96, background: '#CFE0FF', overflow: 'hidden' }}>{i.poster_url && <img src={i.poster_url} alt="" width={72} height={96} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />}</div>
      <div>
        <div className="small muted">{i.topic} · {i.kind === 'video' ? 'Video' : i.kind === 'image' ? 'Bild' : 'Text'} · {ST[i.buffer_status || ''] || i.buffer_status} {i.publish_at ? '· ' + new Date(i.publish_at).toLocaleDateString('de-CH') : ''}</div>
        <b>{i.title}</b>
        <div className="small" style={{ margin: '4px 0' }}>{i.nsrc ? `${i.nsrc} Quelle${i.nsrc > 1 ? 'n' : ''}` : <span style={{ color: '#B3261E' }}>Keine Quellen in der Caption</span>}{i.need_keys.length === 0 && ' · ohne Bedarf-Tag (wird allen gezeigt)'}{i.upstream_changed && <b style={{ color: '#B3261E' }}> · In Buffer geändert, bitte prüfen</b>}</div>
        <label className="small" style={{ marginRight: 12 }}><input type="checkbox" checked={i.reviewed} onChange={e => act(i.id, 'reviewed', e.target.checked)} /> Tierärztlich geprüft</label>
        <label className="small"><input type="checkbox" checked={i.ai_assisted} onChange={e => act(i.id, 'ai', e.target.checked)} /> KI-unterstützt</label>
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          {!i.archived && !i.published && <button className="btn" style={{ width: 'auto', minHeight: 44, fontSize: 15 }} onClick={() => act(i.id, 'publish')}>In den Feed</button>}
          {i.published && <button className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} onClick={() => act(i.id, 'unpublish')}>Aus dem Feed nehmen</button>}
          {i.upstream_changed && <button className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} onClick={() => act(i.id, 'ack')}>Änderung geprüft</button>}
          {!i.archived ? <button className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} onClick={() => act(i.id, 'archive')}>Archivieren</button> : <button className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} onClick={() => act(i.id, 'restore')}>Wiederherstellen</button>}
          <a className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} href={`/item/${i.id}`} target="_blank" rel="noopener">Ansehen</a>{i.ext_link && <a className="btn outline" style={{ width: 'auto', minHeight: 40, fontSize: 14 }} href={i.ext_link} target="_blank" rel="noopener">Instagram</a>}
        </div>
      </div>
    </div>)}
  </main>;
}
