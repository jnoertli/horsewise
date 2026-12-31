'use client';
import Link from 'next/link';
import { Icon, D, Pill, TabBar, BrandBar, post } from '@/components/Ui';
export default function StableClient({ horse, horses, needs, saved, email }: any) {
  async function setNeed(id: number, status: string) { await post('/api/need', { needId: id, status }); window.location.reload(); }
  async function del() { if (!confirm('Delete your account and all horse data? This cannot be undone.')) return; await fetch('/api/account', { method: 'DELETE' }); window.location.href = '/login'; }
  async function out() { await post('/api/logout', {}); window.location.href = '/login'; }
  const open = needs.filter((n: any) => n.status === 'open'); const solved = needs.filter((n: any) => n.status === 'solved');
  return <main className="app">
    <BrandBar />
    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}><div className="serif" style={{ width: 72, height: 72, borderRadius: '50%', background: '#1536B8', color: '#FFD21F', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{horse.name[0]}</div><div><div className="serif" style={{ fontSize: 36, lineHeight: '38px' }}>{horse.name}</div><div className="small muted">{horse.line}</div></div></div>
    {horses.length > 1 && <div style={{ display: 'flex', gap: 6, margin: '10px 0', flexWrap: 'wrap' }}>{horses.map((h: any) => <a key={h.id} className={`chip${h.id === horse.id ? ' sel' : ''}`} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} href={`/stable?h=${h.id}`}>{h.name}</a>)}</div>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>{horse.height && <span className="pill ns">{horse.height} cm</span>}{horse.weight && <Pill kind={horse.est ? 'est' : 'ns'}>{horse.est ? '~ ' : ''}{horse.weight} kg</Pill>}{horse.work && <span className="pill ns">{horse.work} work</span>}</div>
    <div className="card"><b style={{ fontSize: 17 }}>Open needs</b>
      {open.map((n: any) => <div key={n.id} style={{ borderTop: '1px solid #CFE0FF', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span><b style={{ fontSize: 15 }}>{n.label}</b><br /><span className="small muted">You told us</span></span><span><button className="link" onClick={() => setNeed(n.id, 'solved')}>Mark as solved</button><button className="link" onClick={() => setNeed(n.id, 'dismissed')}>Not relevant</button></span></div>)}
      {open.length === 0 && <p className="small muted">Nothing open right now.</p>}</div>
    {solved.map((n: any) => <div className="card" key={n.id} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><Icon d={D.check} size={20} color="#1536B8" sw={2.6} /><span><b>{n.label}</b> solved. You confirmed it.</span></div>)}
    <div className="card"><b style={{ fontSize: 17 }}>Care and feeding</b><p className="small muted" style={{ margin: '4px 0 0' }}>{[horse.housing && `Lives: ${horse.housing}`, horse.feeds?.length && `Eats: ${horse.feeds.join(', ')}`].filter(Boolean).join(' · ')}</p></div>
    <div className="card" style={{ fontSize: 14 }}><Icon d={D.lock} size={16} color="#3A4470" /> Health details: not collected in this version. Export or delete your data anytime.</div>
    <div className="card"><b>Saved ({saved.length})</b>{saved.map((s: any) => <div key={s.id}><Link href={`/item/${s.id}?h=${horse.id}`}>{s.title}</Link></div>)}</div>
    <Link className="btn outline" href="/onboarding?add=1">Add another horse</Link>
    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}><a className="chip" style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 0, textDecoration: 'none', color: 'inherit' }} href="/api/account" download>Export my data</a><button className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={del}>Delete account</button></div>
    <p className="small muted">Signed in as {email}. <button className="link" onClick={out}>Log out</button></p>
    <TabBar active="stable" horse={horse.id} />
  </main>;
}
