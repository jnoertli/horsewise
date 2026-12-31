'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { REGIONS } from '@/lib/body';
import type { Gait, Coat } from './HorseViewer';
import { Pill, Icon, D } from '@/components/Ui';
const Viewer = dynamic(() => import('./HorseViewer'), { ssr: false, loading: () => <div style={{ height: 320, background: '#CFE0FF' }} /> });
export default function HorseBody({ horseId, name }: { horseId: number; name: string }) {
  const [sel, setSel] = useState<string | null>(null); const [gait, setGait] = useState<Gait>('stehen'); const [coat, setCoat] = useState<Coat>('braun'); const r = REGIONS.find(x => x.id === sel);
  return <section style={{ margin: '14px 0' }} aria-label={`${name} erkunden`}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}><b style={{ fontSize: 17 }}>{name} erkunden</b><Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill></div>
    <Viewer selected={sel} onSelect={setSel} gait={gait} coat={coat} />
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0 0' }}>{(['stehen', 'schritt'] as Gait[]).map(g => <button key={g} className={`chip${gait === g ? ' sel' : ''}`} aria-pressed={gait === g} style={{ borderRadius: 0 }} onClick={() => setGait(g)}>{g === 'stehen' ? 'Steht' : 'Im Schritt'}</button>)}<span className="small muted" style={{ marginLeft: 'auto' }}>Fell:</span>{([['braun', '#7a4a2c', 'Brauner'], ['fuchs', '#a4582a', 'Fuchs'], ['schimmel', '#d2d2cf', 'Schimmel']] as [Coat, string, string][]).map(([k, c, l]) => <button key={k} aria-label={l} aria-pressed={coat === k} title={l} onClick={() => setCoat(k)} style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: coat === k ? '3px solid #1536B8' : '2px solid #CFE0FF', cursor: 'pointer' }} />)}</div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0' }}>{REGIONS.map(x => <button key={x.id} className={`chip${sel === x.id ? ' sel' : ''}`} aria-pressed={sel === x.id} style={{ borderRadius: 0 }} onClick={() => setSel(sel === x.id ? null : x.id)}>{x.name}</button>)}</div>
    {!r && <p className="small muted" style={{ margin: 0 }}>Tippe auf einen gelben Punkt oder wähle einen Bereich. Drehe das Pferd mit dem Finger.</p>}
    {r && <div className="card" role="region" aria-live="polite">
      <div className="serif" style={{ fontSize: 28, lineHeight: '30px' }}>{r.name}</div>
      <p style={{ margin: '8px 0' }}>{r.was}</p>
      <b style={{ fontSize: 14 }}>Im Alltag</b><ul style={{ margin: '4px 0 10px', paddingLeft: 20 }}>{r.alltag.map((t, i) => <li key={i}>{t}</li>)}</ul>
      <div className="nob" style={{ display: 'block', borderColor: '#B42318' }}><b style={{ fontSize: 14, color: '#B42318' }}><Icon d={D.alert} size={16} color="#B42318" /> Ruf die Tierarztpraxis an, wenn:</b><ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>{r.warn.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
      <p className="small muted" style={{ margin: '10px 0 0' }}>Allgemeine Information, keine Diagnose und keine Beratung. Wir erfassen keine Gesundheitsdaten von {name}. <Link href={`/ask?h=${horseId}`}>Frag den Assistenten</Link> · <Link href="/vet">Notfall? Das tun, bis jemand da ist</Link></p>
    </div>}
  </section>;
}
