'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon, D, Pill, TabBar, BrandBar, coverClass, coverHorse, post } from '@/components/Ui';
import { Horse } from '@/components/Logo';
import { ReelVideo } from '@/components/VideoCard';
type It = { id: string; topic: string; title: string; cover: string; reasons: { t: string; sub: string }[]; sources: number; saved: boolean; kind: string; video: string | null; poster: string | null; ai: boolean; reviewed: boolean; product: { id: string; n: number } | null; hadProduct: boolean };
export default function FeedClient({ horse, horses, items, season, paused }: { horse: { id: number; name: string }; horses: { id: number; name: string }[]; items: It[]; season: string; paused: boolean }) {
  const [list, setList] = useState(items); const [i, setI] = useState(0); const [sheet, setSheet] = useState<null | 'why' | 'horse'>(null); const [toast, setToast] = useState('');
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2600); };
  const cur = list[i]; const box = useRef<HTMLDivElement>(null); const [muted, setMuted] = useState(true); const [hint, setHint] = useState(true);
  useEffect(() => {
    const root = box.current; if (!root) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const n = Number((e.target as HTMLElement).dataset.i); setI(n); if (n > 0) setHint(false); } }), { root, threshold: 0.6 });
    root.querySelectorAll('.reel').forEach(el => io.observe(el)); return () => io.disconnect();
  }, [list.length]);
  async function fb(kind: string, msg: string) { if (!cur) return; await post('/api/feedback', { horseId: horse.id, itemId: cur.id, kind }); setList(list.filter(x => x.id !== cur.id)); setSheet(null); flash(msg); }
  async function save(it: It) { const on = !it.saved; await post('/api/save', { horseId: horse.id, itemId: it.id, on }); setList(list.map(x => x.id === it.id ? { ...x, saved: on } : x)); }
  return <main className="reelsapp">
    <div className="rb"><BrandBar /></div>
    <div className="reelbar">
      <button onClick={() => setSheet('horse')} aria-label="Pferd wechseln" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 14px 0 6px', borderRadius: 0, background: '#fff', border: '1px solid #CFE0FF', cursor: 'pointer', fontWeight: 700, fontSize: 15, color: 'inherit' }}><span style={{ width: 28, height: 28, borderRadius: '50%', background: '#1536B8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{horse.name[0]}</span>{horse.name}<Icon d={D.down} size={16} /></button>
      <span className="small muted">{list.length ? `Beitrag ${Math.min(i + 1, list.length)} von ${list.length}` : ''} · {({ winter: 'Winter', spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst' } as any)[season]}</span>
    </div>
    <div className="reels" ref={box} tabIndex={0} aria-label="Feed. Wische nach oben für den nächsten Beitrag.">
      {list.map((it, idx) => <section className="reel" data-i={idx} key={it.id} aria-label={it.title}>
        <div className="media">
          {it.kind === 'video' && it.video ? <ReelVideo src={it.video} poster={it.poster} title={it.title} active={idx === i} muted={muted} onSound={() => setMuted(!muted)} />
            : it.kind === 'image' && it.poster ? <div className="cover" style={{ height: '100%', padding: 0, background: '#0A1440' }}><img src={it.poster} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(10,20,64,.15),rgba(10,20,64,.85))' }} />
              <div style={{ position: 'absolute', left: 14, top: 14, display: 'flex', gap: 6, flexWrap: 'wrap', paddingRight: 70 }}>{it.ai && <Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill>}{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div>
              <div className="t" style={{ top: 'auto', bottom: 70 }}><small>{it.topic}</small><div>{it.title}</div></div></div>
            : <div className={`cover ${coverClass(it.cover)}`} style={{ height: '100%' }}><div className="horse"><Horse size={120} color={coverHorse(it.cover)} /></div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingRight: 70 }}>{it.ai && <Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill>}{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div>
              <div style={{ position: 'absolute', right: 12, top: 12 }} className="pill sample">Muster</div>
              <div className="t"><small>{it.topic}</small><div>{it.title}</div></div></div>}
          <div className="side">
            <button className="round" aria-label={it.saved ? 'Gemerkt' : 'Merken'} onClick={() => save(it)}><Icon d={D.bookmark} fill={it.saved ? '#0A1440' : 'none'} /></button>
            <Link className="round" href={`/ask?h=${horse.id}`} aria-label="Fragen"><Icon d={D.chat} /></Link>
          </div>
          {idx === 0 && hint && <div className="swipehint" aria-hidden="true"><Icon d={D.up} size={18} color="#fff" sw={2.4} /> Wisch nach oben</div>}
        </div>
        <div className="info">
          {it.kind === 'video' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}><Pill kind="ns">{it.topic.split(' · ')[0]}</Pill>{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div>}
          <p style={{ margin: 0, fontSize: 15 }}>{it.reasons[0]?.t || 'Passt zu deinem Profil.'} <button className="link" style={{ minHeight: 32, padding: 0 }} onClick={() => setSheet('why')}>Warum das?</button></p>
          <p className="small muted" style={{ margin: '2px 0' }}>{it.sources} Quellen · <Link href={`/item/${it.id}?h=${horse.id}`}>Ganzen Beitrag lesen</Link></p>
          <div style={{ minHeight: 40, display: 'flex', alignItems: 'center' }}>
            {it.product ? <Link href={`/product/${it.product.id}?h=${horse.id}&item=${it.id}`} className="pill" style={{ height: 40, padding: '0 16px', fontSize: 15, background: '#CFE0FF', color: '#1536B8' }}><Icon d={D.bag} size={18} color="#1536B8" sw={2.2} /> {it.product.n} {it.product.n > 1 ? 'Produkte' : 'Produkt'} erwähnt</Link>
              : paused && it.hadProduct ? <span className="small muted"><Icon d={D.alert} size={16} color="#B42318" /> Produktlinks sind nach deinem Tierarzt-Hinweis 24 Stunden pausiert.</span>
              : <span className="small muted"><Icon d={D.check} size={16} color="#1536B8" sw={2.6} /> Dafür braucht es kein Produkt.</span>}
          </div>
        </div>
      </section>)}
      <section className="reel" data-i={list.length} aria-label="Ende des Feeds"><div className="card" style={{ padding: '28px 22px', margin: 'auto 0' }}>
        <div className="serif" style={{ fontSize: 36, lineHeight: '38px' }}>{list.length ? 'Du bist auf dem Laufenden.' : 'Im Moment nichts.'}</div>
        <p className="muted">Das ist alles Relevante für {horse.name} für heute. Wir füllen den Feed nicht auf, damit du weiterscrollst. Frag den Assistenten, wenn dich etwas beschäftigt.</p>
        <Link className="btn" href={`/ask?h=${horse.id}`}>Assistenten fragen</Link>
        <p className="small muted" style={{ marginBottom: 0 }}>Frühe Version: Beiträge sind Entwürfe und noch nicht tierärztlich geprüft. Produkte sind Partner-Links.</p></div></section>
    </div>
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
