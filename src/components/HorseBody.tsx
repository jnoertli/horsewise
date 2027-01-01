'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PRESETS, PRESET_NAME, loadCoat, saveCoat, hexCss, type CoatSpec, type Preset } from '@/lib/coat';
import { REGIONS } from '@/lib/body';
import type { Gait, ModelInfo } from './HorseViewer';
import HorsePhoto from './HorsePhoto';
import { Pill, Icon, D } from '@/components/Ui';
const Viewer = dynamic(() => import('./HorseViewer'), { ssr: false, loading: () => <div style={{ height: 320, background: '#CFE0FF' }} /> });
export default function HorseBody({ horseId, name }: { horseId: number; name: string }) {
  const [sel, setSel] = useState<string | null>(null); const [gait, setGait] = useState<Gait>('stehen'); const [coat, setCoat] = useState<CoatSpec>(PRESETS.braun); const [model, setModel] = useState<ModelInfo>(null); const [photo, setPhoto] = useState(false); const [saved, setSaved] = useState<CoatSpec>(PRESETS.braun); const [custom, setCustom] = useState(false);
  useEffect(() => { const c = loadCoat(horseId); if (c) { setCoat(c); setCustom(true); } }, [horseId]);
  const openEdit = () => { setSaved(coat); setPhoto(true); };
  const save = () => { setCustom(true); saveCoat(horseId, coat); setPhoto(false); };
  const cancel = () => { setCoat(saved); setPhoto(false); };
  const preset = (k: Preset) => { setCoat(PRESETS[k]); setCustom(false); saveCoat(horseId, null); }; const r = REGIONS.find(x => x.id === sel);
  return <section style={{ margin: '14px 0' }} aria-label={`${name} erkunden`}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}><b style={{ fontSize: 17 }}>{name} erkunden</b><Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill></div>
    <div style={photo ? { position: 'sticky', top: 0, zIndex: 5, background: '#fff', paddingBottom: 6 } : undefined}><Viewer selected={sel} onSelect={setSel} gait={gait} coat={coat} onModel={setModel} /></div>
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0 0' }}>{(!model || model.animated) && (['stehen', 'schritt'] as Gait[]).map(g => <button key={g} className={`chip${gait === g ? ' sel' : ''}`} aria-pressed={gait === g} style={{ borderRadius: 0 }} onClick={() => setGait(g)}>{g === 'stehen' ? 'Steht' : 'Im Schritt'}</button>)}<span className="small muted" style={{ marginLeft: 'auto' }}>Fell:</span>{(Object.keys(PRESETS) as Preset[]).map(k => <button key={k} aria-label={PRESET_NAME[k]} aria-pressed={!custom && coat === PRESETS[k]} title={PRESET_NAME[k]} onClick={() => preset(k)} style={{ width: 32, height: 32, borderRadius: '50%', background: hexCss(PRESETS[k].body), border: !custom && coat === PRESETS[k] ? '3px solid #1536B8' : '2px solid #CFE0FF', cursor: 'pointer' }} />)}{custom && <span aria-label="Eigenes Fell" title="Eigenes Fell" style={{ width: 32, height: 32, borderRadius: '50%', background: hexCss(coat.body), border: '3px solid #1536B8', display: 'inline-block' }} />}</div>
    <button className="btn outline" style={{ minHeight: 44, fontSize: 15, marginTop: 8 }} onClick={openEdit}>{custom ? `Aussehen von ${name} ändern` : `So sieht ${name} aus: Foto und Abzeichen`}</button>
    {photo && <HorsePhoto name={name} coat={coat} modelMode={!!model} onChange={setCoat} onSave={save} onCancel={cancel} />}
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
