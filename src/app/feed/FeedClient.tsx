'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, D, Pill, TabBar, BrandBar, coverClass, coverHorse, post } from '@/components/Ui';
import { Horse } from '@/components/Logo';
import VideoCard from '@/components/VideoCard';
type It = { id: string; topic: string; title: string; cover: string; reasons: { t: string; sub: string }[]; sources: number; saved: boolean; kind: string; video: string | null; poster: string | null; ai: boolean; reviewed: boolean; product: { id: string; n: number } | null; hadProduct: boolean };
export default function FeedClient({ horse, horses, items, season, paused }: { horse: { id: number; name: string }; horses: { id: number; name: string }[]; items: It[]; season: string; paused: boolean }) {
  const [list, setList] = useState(items); const [i, setI] = useState(0); const [sheet, setSheet] = useState<null | 'why' | 'horse'>(null); const [toast, setToast] = useState('');
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2600); };
  const cur = list[i];
  async function fb(kind: string, msg: string) { if (!cur) return; await post('/api/feedback', { horseId: horse.id, itemId: cur.id, kind }); setList(list.filter(x => x.id !== cur.id)); setSheet(null); flash(msg); }
  async function save() { if (!cur) return; const on = !cur.saved; await post('/api/save', { horseId: horse.id, itemId: cur.id, on }); setList(list.map(x => x.id === cur.id ? { ...x, saved: on } : x)); }
  return <main className="app">
    <BrandBar />
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 52 }}>
      <button onClick={() => setSheet('horse')} aria-label="Pferd wechseln" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 14px 0 6px', borderRadius: 0, background: '#fff', border: '1px solid #CFE0FF', cursor: 'pointer', fontWeight: 600 }}><span style={{ width: 32, height: 32, borderRadius: '50%', background: '#1536B8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{horse.name[0]}</span>{horse.name}<Icon d={D.chev} size={18} /></button>
      <span className="small muted">{list.length ? `Beitrag ${Math.min(i + 1, list.length)} von ${list.length}` : ''} · {({ winter: 'Winter', spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst' } as any)[season]}</span>
    </div>
    {cur ? <>
      {cur.kind === 'video' && cur.video ? <div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}><Pill kind="ns">{cur.topic.split(' · ')[0]}</Pill>{!cur.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div>
        <VideoCard key={cur.id} src={cur.video} poster={cur.poster} title={cur.title} />
      </div> :
      <div className={`cover ${coverClass(cur.cover)}`}><div className="horse"><Horse size={120} color={coverHorse(cur.cover)} /></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingRight: 70 }}><Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill><Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill></div>
        <div style={{ position: 'absolute', right: 12, top: 12 }} className="pill sample">Muster</div>
        <div className="t"><small>{cur.topic}</small><div>{cur.title}</div></div>
      </div>
      }
      <p style={{ margin: '10px 0 0', fontSize: 15 }}>{cur.reasons[0]?.t || 'Passt zu deinem Profil.'} <button className="link" style={{ minHeight: 32, padding: 0 }} onClick={() => setSheet('why')}>Warum das?</button></p>
      <p className="small muted" style={{ margin: '2px 0' }}>{cur.sources} Quellen · <Link href={`/item/${cur.id}?h=${horse.id}`}>Ganzen Beitrag lesen</Link></p>
      <div style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
        {cur.product ? <Link href={`/product/${cur.product.id}?h=${horse.id}&item=${cur.id}`} className="pill" style={{ height: 44, padding: '0 16px', fontSize: 15, background: '#CFE0FF', color: '#1536B8' }}><Icon d={D.bag} size={18} color="#1536B8" sw={2.2} />{cur.product.n} {cur.product.n > 1 ? 'Produkte' : 'Produkt'} erwähnt</Link>
          : paused && cur.hadProduct ? <span className="small muted"><Icon d={D.alert} size={16} color="#B42318" /> Produktlinks sind nach deinem Tierarzt-Hinweis 24 Stunden pausiert.</span>
          : <span className="small muted"><Icon d={D.check} size={16} color="#1536B8" sw={2.6} /> Dafür braucht es kein Produkt.</span>}
      </div>
      <div className="rail">
        <div className="a"><button className="round" aria-label={cur.saved ? 'Gemerkt' : 'Merken'} onClick={save}><Icon d={D.bookmark} fill={cur.saved ? '#0A1440' : 'none'} /></button>{cur.saved ? 'Gemerkt' : 'Merken'}</div>
        <div className="a"><Link className="round" href={`/ask?h=${horse.id}`} aria-label="Fragen"><Icon d={D.chat} /></Link>Fragen</div>
        <div className="a"><button className="round" aria-label="Zurück" onClick={() => setI(Math.max(0, i - 1))}><Icon d={D.up} sw={2.2} /></button>Zurück</div>
        <div className="a"><button className="round pri" aria-label="Weiter" onClick={() => setI(Math.min(list.length, i + 1))}><Icon d={D.down} color="#fff" sw={2.4} /></button>Weiter</div>
      </div></> :
      <div className="card" style={{ padding: '28px 22px', marginTop: 20 }}>
        <div className="serif" style={{ fontSize: 36, lineHeight: '38px' }}>{list.length ? 'Du bist auf dem Laufenden.' : 'Im Moment nichts.'}</div>
        <p className="muted">Das ist alles Relevante für {horse.name} für heute. Wir füllen den Feed nicht auf, damit du weiterscrollst. Frag den Assistenten, wenn dich etwas beschäftigt.</p>
        <Link className="btn" href={`/ask?h=${horse.id}`}>Assistenten fragen</Link></div>}
    <p className="small muted" style={{ marginTop: 16 }}>Frühe Version: Beiträge sind Entwürfe und noch nicht tierärztlich geprüft. Produkte sind Partner-Links.</p>
    {sheet === 'why' && cur && <><div className="overlay" onClick={() => setSheet(null)} /><div className="sheet" role="dialog" aria-label="Warum sehe ich das?"><div className="grab" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div className="serif" style={{ fontSize: 30, lineHeight: '34px' }}>Warum sehe ich das?</div><button className="round" style={{ margin: 0 }} aria-label="Schliessen" onClick={() => setSheet(null)}><Icon d={D.x} size={20} /></button></div>
      <div style={{ display: 'flex', gap: 6, margin: '8px 0', flexWrap: 'wrap' }}><Pill kind="ns">Nicht gesponsert</Pill>{cur.ai && <Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill>}{!cur.reviewed && <Pill kind="draft">Noch nicht tierärztlich geprüft</Pill>}</div>
      {cur.reasons.map((r, k) => <div className="why" key={k}><i>{k + 1}</i><div><div style={{ fontWeight: 600 }}>{r.t}</div><div className="small muted">{r.sub}</div></div></div>)}
      <div className="card" style={{ background: '#FFFFFF', fontSize: 14 }}><b>So ist das entstanden.</b> {cur.ai ? 'Mit KI aus gespeicherten Quellen und einer von Menschen geschriebenen Gliederung entworfen.' : 'Von der Redaktion von The Equinsider erstellt, mit Quellen im Video.'} {cur.reviewed ? '' : 'Eine Tierärztin oder ein Tierarzt hat es noch nicht geprüft.'} Das Ranking nutzt nie Provisionen oder Zahlungen.</div>
      <div style={{ display: 'flex', gap: 8 }}>{[['not_relevant', 'Nicht relevant', 'Verstanden. Wir zeigen weniger davon.'], ['already_solved', 'Schon gelöst', 'Als gelöst markiert.']].map(([k, l, m]) => <button key={k} className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={() => fb(k, m)}>{l}</button>)}<button className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={() => setSheet('horse')}>Pferd wechseln</button></div>
      <p style={{ textAlign: 'center' }}><Link className="link" href={`/stable?h=${horse.id}`}>Profil von {horse.name} bearbeiten</Link></p></div></>}
    {sheet === 'horse' && <><div className="overlay" onClick={() => setSheet(null)} /><div className="sheet" role="dialog" aria-label="Wessen Feed?"><div className="grab" /><div className="serif" style={{ fontSize: 28 }}>Wessen Feed?</div>
      {horses.map(h => <a key={h.id} className={`opt${h.id === horse.id ? ' sel' : ''}`} href={`/feed?h=${h.id}`} style={{ textDecoration: 'none', color: 'inherit' }}><b>{h.name}</b></a>)}
      <a className="btn outline" href="/onboarding?add=1">Weiteres Pferd hinzufügen</a><button className="link" onClick={() => setSheet(null)}>Schliessen</button></div></>}
    {toast && <div className="toast" role="status">{toast}</div>}
    <TabBar active="feed" horse={horse.id} />
  </main>;
}
