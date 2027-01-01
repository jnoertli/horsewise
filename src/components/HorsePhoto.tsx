'use client';
import { useRef, useState } from 'react';
import { medianColor, coatFromPick, hexCss, LEG_NAMES, LEG_POS, STRIPE_NAMES, NO_FACE, NO_LEGS, type CoatSpec, type LegMark, type Legs, type Stripe } from '@/lib/coat';
// Aussehen bearbeiten: Farben aus einem Foto (nur im Browser gelesen, nie hochgeladen oder gespeichert) und Abzeichen per Auswahl.
// Die Änderungen sind sofort am Pferd darüber zu sehen.
const W = 320;
export default function HorsePhoto({ name, coat, modelMode, onChange, onSave, onCancel }: { name: string; coat: CoatSpec; modelMode?: boolean; onChange: (c: CoatSpec) => void; onSave: () => void; onCancel: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null); const file = useRef<HTMLInputElement>(null); const modeRef = useRef<'body' | 'mane'>('body');
  const [has, setHas] = useState(false); const [err, setErr] = useState(''); const [mode, setModeState] = useState<'body' | 'mane'>('body'); const [pin, setPin] = useState<{ body?: [number, number]; mane?: [number, number] }>({});
  const setMode = (m: 'body' | 'mane') => { modeRef.current = m; setModeState(m); };
  const set = (p: Partial<CoatSpec>) => onChange({ ...coat, ...p }); const face = (p: Partial<CoatSpec['face']>) => set({ face: { ...coat.face, ...p } });
  const leg = (i: number, v: LegMark) => set({ legs: coat.legs.map((x, k) => (k === i ? v : x)) as Legs });
  const load = async (f: File) => {
    setErr(''); if (!/^image\//.test(f.type)) { setErr('Bitte wähle ein Bild.'); return; } if (f.size > 25 * 1024 * 1024) { setErr('Das Bild ist zu gross (max. 25 MB).'); return; }
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); const h = Math.round((bmp.height / bmp.width) * W); const c = cv.current as HTMLCanvasElement; c.width = W; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D; g.drawImage(bmp, 0, 0, W, h); bmp.close?.();
      const cx = Math.round(W / 2), cy = Math.round(h / 2); onChange({ ...coat, body: coatFromPick(medianColor(g.getImageData(cx - 12, cy - 12, 24, 24).data), 'body') }); setPin({ body: [cx, cy] }); setHas(true); setMode('body');
    } catch { setErr('Das Bild konnte nicht gelesen werden. Versuche JPG oder PNG.'); }
  };
  const pick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = cv.current; if (!c || !has) return; const r = c.getBoundingClientRect(); const x = Math.round(((e.clientX - r.left) / r.width) * c.width), y = Math.round(((e.clientY - r.top) / r.height) * c.height);
    const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D; const x0 = Math.max(0, Math.min(c.width - 9, x - 4)), y0 = Math.max(0, Math.min(c.height - 9, y - 4));
    const m = modeRef.current; const col = coatFromPick(medianColor(g.getImageData(x0, y0, 9, 9).data), m);
    if (m === 'body') { onChange({ ...coat, body: col }); setPin(p => ({ ...p, body: [x, y] })); setMode('mane'); } else { onChange({ ...coat, points: col }); setPin(p => ({ ...p, mane: [x, y] })); }
  };
  const sw = (c: number) => <span aria-hidden style={{ display: 'inline-block', width: 20, height: 20, background: hexCss(c), border: '2px solid #0A1440', verticalAlign: 'middle', marginRight: 6 }} />;
  const sel = { height: 40, border: '2px solid #CFE0FF', background: '#fff', font: 'inherit', padding: '0 8px', width: '100%' } as const;
  const h3 = { fontSize: 14, margin: '14px 0 6px', display: 'block' } as const;
  return <div className="card" role="region" aria-label={`Aussehen von ${name} bearbeiten`} style={{ background: '#fff', margin: '10px 0' }}>
    <b style={{ fontSize: 18 }}>So sieht {name} aus</b>
    <p className="small muted" style={{ margin: '4px 0 0' }}>Die Änderungen siehst du sofort am Pferd oben.</p>

    <b style={h3}>Farbe aus einem Foto</b>
    <p className="small muted" style={{ margin: '0 0 8px' }}>Das Foto bleibt auf deinem Gerät und wird nicht hochgeladen oder gespeichert. Gespeichert werden nur die Farben.</p>
    <input ref={file} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) load(f); e.target.value = ''; }} />
    <button className="btn outline" style={{ minHeight: 44, fontSize: 15 }} onClick={() => file.current?.click()}>{has ? 'Anderes Foto wählen' : 'Foto wählen oder aufnehmen'}</button>
    {err && <p role="alert" style={{ color: '#B42318', margin: '8px 0 0' }}>{err}</p>}
    <div style={{ position: 'relative', display: has ? 'block' : 'none', marginTop: 10 }}>
      <canvas ref={cv} onPointerDown={pick} aria-label="Foto. Tippe auf das Fell oder die Mähne." style={{ width: '100%', display: 'block', touchAction: 'manipulation', cursor: 'crosshair', background: '#CFE0FF' }} />
      {(['body', 'mane'] as const).map(k => pin[k] && cv.current && <span key={k} aria-hidden style={{ pointerEvents: 'none', position: 'absolute', left: `${(pin[k]![0] / cv.current.width) * 100}%`, top: `${(pin[k]![1] / cv.current.height) * 100}%`, width: 18, height: 18, marginLeft: -9, marginTop: -9, border: '3px solid #fff', outline: '2px solid #0A1440', background: hexCss(k === 'body' ? coat.body : coat.points), borderRadius: '50%' }} />)}
    </div>
    {has && <div style={{ display: 'flex', gap: 6, margin: '10px 0 0', flexWrap: 'wrap' }}>{(['body', 'mane'] as const).map(k => <button key={k} className={`chip${mode === k ? ' sel' : ''}`} aria-pressed={mode === k} style={{ borderRadius: 0 }} onClick={() => setMode(k)}>{sw(k === 'body' ? coat.body : coat.points)}{k === 'body' ? 'Fell' : 'Mähne und Schweif'}</button>)}</div>}
    {has && <p className="small muted" style={{ margin: '6px 0 0' }}>Tippe ins Foto auf {mode === 'body' ? 'das Fell, an einer Stelle ohne Schatten oder Glanz' : 'die Mähne'}.</p>}

    <b style={h3}>Gesicht</b>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{STRIPE_NAMES.map((n, i) => <button key={n} className={`chip${coat.face.stripe === i ? ' sel' : ''}`} aria-pressed={coat.face.stripe === i} style={{ borderRadius: 0 }} onClick={() => face({ stripe: i as Stripe })}>{n}</button>)}</div>
    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', margin: '10px 0 0' }}>
      <label className="small"><input type="checkbox" checked={coat.face.star} onChange={e => face({ star: e.target.checked })} /> Stern</label>
      <label className="small"><input type="checkbox" checked={coat.face.snip} onChange={e => face({ snip: e.target.checked })} /> Schnippe (Nase)</label>
      <label className="small"><input type="checkbox" checked={coat.face.broken} disabled={coat.face.stripe === 0} onChange={e => face({ broken: e.target.checked })} /> Streifen unterbrochen</label>
      <label className="small"><input type="checkbox" checked={coat.face.bald} onChange={e => face({ bald: e.target.checked })} /> Laterne (ganzes Gesicht)</label>
    </div>

    <b style={h3}>Beine</b>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{LEG_POS.map((l, i) => <label key={l} className="small">{l}<select style={sel} value={coat.legs[i]} onChange={e => leg(i, Number(e.target.value) as LegMark)}>{LEG_NAMES.map((n, v) => <option key={n} value={v}>{n}</option>)}</select></label>)}</div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0 0' }}>
      <button className="chip" style={{ borderRadius: 0 }} onClick={() => set({ legs: [2, 2, 2, 2] })}>Alle vier Socken</button>
      <button className="chip" style={{ borderRadius: 0 }} onClick={() => set({ legs: [4, 4, 4, 4] })}>Alle vier Strümpfe</button>
      <button className="chip" style={{ borderRadius: 0 }} onClick={() => set({ legs: NO_LEGS })}>Keine weissen Beine</button>
    </div>
    <label className="small" style={{ display: 'block', margin: '10px 0 0' }}><input type="checkbox" checked={coat.jagged} onChange={e => set({ jagged: e.target.checked })} /> Unregelmässige, gezackte Ränder</label>
    <button className="chip" style={{ borderRadius: 0, marginTop: 10 }} onClick={() => set({ face: NO_FACE, legs: NO_LEGS, jagged: false })}>Alle Abzeichen entfernen</button>
    {!modelMode && <p className="small muted" style={{ margin: '8px 0 0' }}>Beim einfachen Pferd werden Streifen, Socken und Strümpfe nur angedeutet.</p>}

    <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
      <button className="btn" style={{ minHeight: 48, fontSize: 16 }} onClick={onSave}>Speichern</button>
      <button className="btn outline" style={{ minHeight: 48, fontSize: 16 }} onClick={onCancel}>Abbrechen</button>
    </div>
  </div>;
}
