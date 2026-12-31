'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, D, Pill, TabBar, BrandBar, post } from '@/components/Ui';
export default function AskClient({ horse, msgs, paused }: { horse: { id: number; name: string }; msgs: { id: number; role: string; text: string; sources: { title: string }[]; product_id: string | null }[]; paused: boolean }) {
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const sug = [`Was soll ich ${horse.name} im Winter füttern?`, `Braucht ${horse.name} ein Ergänzungsfutter für glänzendes Fell?`, `Wie lese ich ein Futteretikett?`];
  async function send(t: string) { if (!t.trim() || busy) return; setBusy(true); setErr(''); const r = await post('/api/chat', { horseId: horse.id, text: t }); setBusy(false); if (r.redFlag) { window.location.href = '/vet?s=ask'; return; } if (!r.ok) { setErr(r.error || 'Etwas ist schiefgelaufen.'); return; } setText(''); window.location.reload(); }
  return <main className="app">
    <BrandBar />
    <h1 className="h1" style={{ marginBottom: 0 }}>Fragen</h1><p className="small muted" style={{ marginTop: 2 }}>Ein KI-Assistent, keine Tierärztin. Er antwortet aus gespeicherten Quellen und sagt, wenn er etwas nicht weiss.</p>
    {msgs.length === 0 && <p className="muted">Frag zu Fütterung, Raufutter, Wasseraufnahme, Fell oder Kosten bei {horse.name}.</p>}
    {msgs.map(m => m.role === 'user' ? <div key={m.id} className="bubble me">{m.text}</div> :
      <div key={m.id} className="bubble ai"><div style={{ marginBottom: 6 }}><Pill kind="ai" icon={D.spark}>KI-Antwort</Pill></div>{m.text}{m.sources?.length > 0 && <div className="small muted" style={{ marginTop: 6 }}>Quellen: {m.sources.map(s => s.title).join('; ')}</div>}
        {m.product_id && !paused && <Link className="btn outline" style={{ marginTop: 8, minHeight: 44, fontSize: 15 }} href={`/product/${m.product_id}?h=${horse.id}`}>Eine Option ansehen, mit Gründen dagegen</Link>}</div>)}
    {msgs.length < 6 && <div style={{ margin: '12px 0' }}>{sug.map(s => <button key={s} className="opt" style={{ minHeight: 44, fontSize: 14 }} onClick={() => send(s)}><span style={{ color: 'inherit' }}>{s}</span></button>)}</div>}
    {err && <div className="err" role="alert">{err}</div>}
    <form onSubmit={e => { e.preventDefault(); send(text); }} style={{ display: 'flex', gap: 8 }}><input className="input" style={{ marginBottom: 0 }} value={text} onChange={e => setText(e.target.value)} placeholder={`Frag zu ${horse.name}`} aria-label="Deine Frage" maxLength={500} /><button className="round pri" style={{ margin: 0, borderRadius: 0, flex: 'none', height: 52, width: 52 }} aria-label="Senden" disabled={busy}><Icon d={D.send} color="#fff" sw={2.4} /></button></form>
    <TabBar active="ask" horse={horse.id} />
  </main>;
}
