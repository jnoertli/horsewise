'use client';
import Link from 'next/link';
import HorseBody from '@/components/HorseBody';
import { useState } from 'react';
import { Icon, D, Pill, TabBar, BrandBar, post } from '@/components/Ui';
export default function StableClient({ horse, horses, needs, saved, email }: any) {
  async function setNeed(id: number, status: string) { await post('/api/need', { needId: id, status }); window.location.reload(); }
  async function del() { if (!confirm('Konto und alle Pferdedaten löschen? Das lässt sich nicht rückgängig machen.')) return; await fetch('/api/account', { method: 'DELETE' }); window.location.href = '/login'; }
  async function out() { await post('/api/logout', {}); window.location.href = '/login'; }
  const [pwOpen, setPwOpen] = useState(false); const [oldPw, setOldPw] = useState(''); const [newPw, setNewPw] = useState(''); const [pwMsg, setPwMsg] = useState('');
  async function changePw(e: React.FormEvent) { e.preventDefault(); setPwMsg(''); const r = await post('/api/password', { oldPassword: oldPw, newPassword: newPw }); if (!r.ok) { setPwMsg(r.error || 'Etwas ist schiefgelaufen.'); return; } setPwMsg('Passwort geändert.'); setOldPw(''); setNewPw(''); }
  const open = needs.filter((n: any) => n.status === 'open'); const solved = needs.filter((n: any) => n.status === 'solved');
  return <main className="app">
    <BrandBar />
    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}><div className="serif" style={{ width: 72, height: 72, borderRadius: '50%', background: '#1536B8', color: '#FFD21F', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{horse.name[0]}</div><div><div className="serif" style={{ fontSize: 36, lineHeight: '38px' }}>{horse.name}</div><div className="small muted">{horse.line}</div></div></div>
    {horses.length > 1 && <div style={{ display: 'flex', gap: 6, margin: '10px 0', flexWrap: 'wrap' }}>{horses.map((h: any) => <a key={h.id} className={`chip${h.id === horse.id ? ' sel' : ''}`} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} href={`/stable?h=${h.id}`}>{h.name}</a>)}</div>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>{horse.height && <span className="pill ns">{horse.height} cm</span>}{horse.weight && <Pill kind={horse.est ? 'est' : 'ns'}>{horse.est ? '~ ' : ''}{horse.weight} kg</Pill>}{horse.work && <span className="pill ns">{horse.work} Arbeit</span>}</div>
    <HorseBody horseId={horse.id} name={horse.name} />
    <div className="card"><b style={{ fontSize: 17 }}>Offene Anliegen</b>
      {open.map((n: any) => <div key={n.id} style={{ borderTop: '1px solid #CFE0FF', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span><b style={{ fontSize: 15 }}>{n.label}</b><br /><span className="small muted">Du hast es uns gesagt</span></span><span><button className="link" onClick={() => setNeed(n.id, 'solved')}>Als gelöst markieren</button><button className="link" onClick={() => setNeed(n.id, 'dismissed')}>Nicht relevant</button></span></div>)}
      {open.length === 0 && <p className="small muted">Im Moment nichts offen.</p>}</div>
    {solved.map((n: any) => <div className="card" key={n.id} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><Icon d={D.check} size={20} color="#1536B8" sw={2.6} /><span><b>{n.label}</b> gelöst. Du hast es bestätigt.</span></div>)}
    <div className="card"><b style={{ fontSize: 17 }}>Haltung und Fütterung</b><p className="small muted" style={{ margin: '4px 0 0' }}>{[horse.housing && `Haltung: ${({ box: 'Box mit Auslauf', paddock: 'Paddock', mixed: 'Gemischt' } as any)[horse.housing] || horse.housing}`, horse.feeds?.length && `Frisst: ${horse.feeds.map((f: string) => ({ hay: 'Heu', grass: 'Gras', pellets: 'Pellets', muesli: 'Müesli', mash: 'Mash' } as any)[f] || f).join(', ')}`].filter(Boolean).join(' · ')}</p></div>
    <div className="card" style={{ fontSize: 14 }}><Icon d={D.lock} size={16} color="#3A4470" /> Gesundheitsangaben: In dieser Version erfassen wir keine. Du kannst deine Daten jederzeit exportieren oder löschen.</div>
    <div className="card"><b>Gemerkt ({saved.length})</b>{saved.map((s: any) => <div key={s.id}><Link href={`/item/${s.id}?h=${horse.id}`}>{s.title}</Link></div>)}</div>
    <Link className="btn outline" href={`/shop?h=${horse.id}`}>Partner-Shop ansehen</Link>
    <Link className="btn outline" href="/onboarding?add=1">Weiteres Pferd hinzufügen</Link>
    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}><a className="chip" style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 0, textDecoration: 'none', color: 'inherit' }} href="/api/account" download>Meine Daten exportieren</a><button className="chip" style={{ flex: 1, borderRadius: 0, }} onClick={del}>Konto löschen</button></div>
    <button className="link" onClick={() => setPwOpen(!pwOpen)}>Passwort ändern</button>
    {pwOpen && <form onSubmit={changePw} className="card"><label className="lab" htmlFor="op">Aktuelles Passwort</label><input id="op" className="input" type="password" autoComplete="current-password" value={oldPw} onChange={e => setOldPw(e.target.value)} required /><label className="lab" htmlFor="np">Neues Passwort (mindestens 8 Zeichen)</label><input id="np" className="input" type="password" autoComplete="new-password" value={newPw} onChange={e => setNewPw(e.target.value)} required />{pwMsg && <div className={pwMsg === 'Passwort geändert.' ? 'small' : 'err'} role="status">{pwMsg}</div>}<button className="btn">Passwort speichern</button></form>}
    <p className="small muted">Angemeldet als {email}. <button className="link" onClick={out}>Abmelden</button></p>
    <TabBar active="stable" horse={horse.id} />
  </main>;
}
