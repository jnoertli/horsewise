'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, D, Pill, TabBar, BrandBar, coverClass, coverHorse, post } from '@/components/Ui';
import { Horse } from '@/components/Logo';
type It = { id: string; topic: string; title: string; cover: string; reasons: { t: string; sub: string }[]; sources: number; saved: boolean; product: { id: string; n: number } | null; hadProduct: boolean };
export default function FeedClient({ horse, horses, items, season, paused }: { horse: { id: number; name: string }; horses: { id: number; name: string }[]; items: It[]; season: string; paused: boolean }) {
  const [list, setList] = useState(items); const [i, setI] = useState(0); const [sheet, setSheet] = useState<null | 'why' | 'horse'>(null); const [toast, setToast] = useState('');
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2600); };
  const cur = list[i];
  async function fb(kind: string, msg: string) { if (!cur) return; await post('/api/feedback', { horseId: horse.id, itemId: cur.id, kind }); setList(list.filter(x => x.id !== cur.id)); setSheet(null); flash(msg); }
  async function save() { if (!cur) return; const on = !cur.saved; await post('/api/save', { horseId: horse.id, itemId: cur.id, on }); setList(list.map(x => x.id === cur.id ? { ...x, saved: on } : x)); }
  return <main className="app">
    <BrandBar />
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52 }}>
      <button onClick={() => setSheet('horse')} aria-label="Switch horse" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 14px 0 6px', borderRadius: 0, background: '#fff', border: '1px solid #CFE0FF', cursor: 'pointer', fontWeight: 600 }}><span style={{ width: 32, height: 32, borderRadius: '50%', background: '#1536B8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{horse.name[0]}</span>{horse.name}<Icon d={D.chev} size={18} /></button>
      <span className="small muted">{list.length ? `Item ${Math.min(i + 1, list.length)} of ${list.length}` : ''} · {season}</span>
    </div>
    {cur ? <>
      <div className={`cover ${coverClass(cur.cover)}`}><div className="horse"><Horse size={120} color={coverHorse(cur.cover)} /></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingRight: 70 }}><Pill kind="ai" icon={D.spark}>AI-assisted</Pill><Pill kind="draft">Draft: not vet reviewed</Pill></div>
        <div style={{ position: 'absolute', right: 12, top: 12 }} className="pill sample">Sample</div>
        <div className="t"><small>{cur.topic}</small><div>{cur.title}</div></div>
      </div>
      <p style={{ margin: '10px 0 0', fontSize: 15 }}>For {horse.name}: {cur.reasons[0]?.t.replace(/^You told us /, 'you told us ') || 'matches your profile.'} <button className="link" style={{ minHeight: 32, padding: 0 }} onClick={() => setSheet('why')}>Why this?</button></p>
      <p className="small muted" style={{ margin: '2px 0' }}>{cur.sources} sources · <Link href={`/item/${cur.id}?h=${horse.id}`}>Read the full item</Link></p>
      <div style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
        {cur.product ? <Link href={`/product/${cur.product.id}?h=${horse.id}&item=${cur.id}`} className="pill" style={{ height: 44, padding: '0 16px', fontSize: 15, background: '#CFE0FF', color: '#1536B8' }}><Icon d={D.bag} size={18} color="#1536B8" sw={2.2} />{cur.product.n} product{cur.product.n > 1 ? 's' : ''} mentioned</Link>
          : paused && cur.hadProduct ? <span className="small muted"><Icon d={D.alert} size={16} color="#B42318" /> Product links are paused for 24 hours after your vet alert.</span>
          : <span className="small muted"><Icon d={D.check} size={16} color="#1536B8" sw={2.6} /> No product needed for this.</span>}
      </div>
      <div className="rail">
        <div className="a"><button className="round" aria-label={cur.saved ? 'Saved' : 'Save'} onClick={save}><Icon d={D.bookmark} fill={cur.saved ? '#0A1440' : 'none'} /></button>{cur.saved ? 'Saved' : 'Save'}</div>
        <div className="a"><Link className="round" href={`/ask?h=${horse.id}`} aria-label="Ask"><Icon d={D.chat} /></Link>Ask</div>
        <div className="a"><button className="round" aria-label="Previous" onClick={() => setI(Math.max(0, i - 1))}><Icon d={D.up} sw={2.2} /></button>Previous</div>
        <div className="a"><button className="round pri" aria-label="Next" onClick={() => setI(Math.min(list.length, i + 1))}><Icon d={D.down} color="#fff" sw={2.4} /></button>Next</div>
      </div></> :
      <div className="card" style={{ padding: '28px 22px', marginTop: 20 }}>
        <div className="serif" style={{ fontSize: 36, lineHeight: '38px' }}>{list.length ? 'You are all caught up.' : 'Nothing right now.'}</div>
        <p className="muted">That is everything relevant for {horse.name} today. We do not pad the feed to keep you scrolling. Ask the assistant if something is on your mind.</p>
        <Link className="btn" href={`/ask?h=${horse.id}`}>Ask the assistant</Link></div>}
    <p className="small muted" style={{ marginTop: 16 }}>Early version: content and sellers are samples and not yet reviewed by a vet.</p>
    {sheet === 'why' && cur && <><div className="overlay" onClick={() => setSheet(null)} /><div className="sheet" role="dialog" aria-label="Why am I seeing this?"><div className="grab" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div className="serif" style={{ fontSize: 30, lineHeight: '34px' }}>Why am I seeing this?</div><button className="round" style={{ margin: 0 }} aria-label="Close" onClick={() => setSheet(null)}><Icon d={D.x} size={20} /></button></div>
      <div style={{ display: 'flex', gap: 6, margin: '8px 0', flexWrap: 'wrap' }}><Pill kind="ns">Not sponsored</Pill><Pill kind="ai" icon={D.spark}>AI-assisted</Pill><Pill kind="draft">Not vet reviewed yet</Pill></div>
      {cur.reasons.map((r, k) => <div className="why" key={k}><i>{k + 1}</i><div><div style={{ fontWeight: 600 }}>{r.t}</div><div className="small muted">{r.sub}</div></div></div>)}
      <div className="card" style={{ background: '#FFFFFF', fontSize: 14 }}><b>How this was made.</b> Drafted with AI from stored sources and a human-written outline. A vet advisor has not reviewed it yet. Ranking never uses commissions or payments.</div>
      <div style={{ display: 'flex', gap: 8 }}>{[['not_relevant', 'Not relevant', 'Got it. We will show fewer like this.'], ['already_solved', 'Already solved', 'Marked as solved.']].map(([k, l, m]) => <button key={k} className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={() => fb(k, m)}>{l}</button>)}<button className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={() => setSheet('horse')}>Switch horse</button></div>
      <p style={{ textAlign: 'center' }}><Link className="link" href={`/stable?h=${horse.id}`}>Edit {horse.name}&apos;s profile</Link></p></div></>}
    {sheet === 'horse' && <><div className="overlay" onClick={() => setSheet(null)} /><div className="sheet" role="dialog" aria-label="Whose feed?"><div className="grab" /><div className="serif" style={{ fontSize: 28 }}>Whose feed?</div>
      {horses.map(h => <a key={h.id} className={`opt${h.id === horse.id ? ' sel' : ''}`} href={`/feed?h=${h.id}`} style={{ textDecoration: 'none', color: 'inherit' }}><b>{h.name}</b></a>)}
      <a className="btn outline" href="/onboarding?add=1">Add another horse</a><button className="link" onClick={() => setSheet(null)}>Close</button></div></>}
    {toast && <div className="toast" role="status">{toast}</div>}
    <TabBar active="feed" horse={horse.id} />
  </main>;
}
