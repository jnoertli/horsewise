'use client';
import { useEffect, useRef, useState } from 'react';
import { medianColor, coatFromPick, hexCss, buildCoat, type CoatSpec, type Socks } from '@/lib/coat';
// Foto → Fellprofil. Das Bild wird nur im Browser gelesen und nie hochgeladen oder gespeichert. Gespeichert werden nur die gewählten Farben.
const W = 320;
export default function HorsePhoto({ name, initial, modelMode, onApply, onClose }: { name: string; modelMode?: boolean; initial: CoatSpec; onApply: (c: CoatSpec) => void; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null); const file = useRef<HTMLInputElement>(null);
  const modeRef = useRef<'body' | 'mane'>('body'); const [has, setHas] = useState(false); const [err, setErr] = useState(''); const [mode, setModeState] = useState<'body' | 'mane'>('body'); const setMode = (m: 'body' | 'mane') => { modeRef.current = m; setModeState(m); };
  const [body, setBody] = useState(initial.body); const [mane, setMane] = useState(initial.points); const [blaze, setBlaze] = useState(initial.blaze); const [socks, setSocks] = useState<Socks>(initial.socks);
  const [pin, setPin] = useState<{ body?: [number, number]; mane?: [number, number] }>({});
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const load = async (f: File) => {
    setErr(''); if (!/^image\//.test(f.type)) { setErr('Bitte wähle ein Bild.'); return; } if (f.size > 25 * 1024 * 1024) { setErr('Das Bild ist zu gross (max. 25 MB).'); return; }
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); const h = Math.round((bmp.height / bmp.width) * W); const c = cv.current as HTMLCanvasElement; c.width = W; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D; g.drawImage(bmp, 0, 0, W, h); bmp.close?.();
      // Startwert: Mitte des Bildes (dort steht meist der Rumpf). Du korrigierst mit einem Tipp.
      const cx = Math.round(W / 2), cy = Math.round(h / 2); setBody(coatFromPick(medianColor(g.getImageData(cx - 12, cy - 12, 24, 24).data), 'body')); setPin({ body: [cx, cy] }); setHas(true); setMode('body');
    } catch { setErr('Das Bild konnte nicht gelesen werden. Versuche JPG oder PNG.'); }
  };
  const pick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = cv.current; if (!c || !has) return; const r = c.getBoundingClientRect(); const x = Math.round(((e.clientX - r.left) / r.width) * c.width), y = Math.round(((e.clientY - r.top) / r.height) * c.height);
    const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D; const x0 = Math.max(0, Math.min(c.width - 9, x - 4)), y0 = Math.max(0, Math.min(c.height - 9, y - 4));
    const m = modeRef.current; const col = coatFromPick(medianColor(g.getImageData(x0, y0, 9, 9).data), m); if (m === 'body') { setBody(col); setPin(p => ({ ...p, body: [x, y] })); setMode('mane'); } else { setMane(col); setPin(p => ({ ...p, mane: [x, y] })); }
  };
  const lbl = ['Vorne links', 'Vorne rechts', 'Hinten links', 'Hinten rechts'];
  const sw = (c: number) => <span aria-hidden style={{ display: 'inline-block', width: 20, height: 20, background: hexCss(c), border: '2px solid #0A1440', verticalAlign: 'middle', marginRight: 6 }} />;
  return <div role="dialog" aria-modal="true" aria-label={`Foto von ${name} nutzen`} style={{ position: 'fixed', inset: 0, background: 'rgba(10,20,64,.6)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
    <div className="card" style={{ background: '#fff', width: '100%', maxWidth: 480, maxHeight: '92dvh', overflow: 'auto', margin: 0 }} onClick={e => e.stopPropagation()}>
      <b style={{ fontSize: 18 }}>So sieht {name} aus</b>
      <p className="small muted" style={{ margin: '4px 0 10px' }}>Wähle ein Foto. Es bleibt auf deinem Gerät und wird nicht hochgeladen oder gespeichert. Gespeichert werden nur die Farben.</p>
      <input ref={file} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) load(f); e.target.value = ''; }} />
      <button className="btn outline" style={{ minHeight: 44, fontSize: 15 }} onClick={() => file.current?.click()}>{has ? 'Anderes Foto wählen' : 'Foto wählen oder aufnehmen'}</button>
      {err && <p role="alert" style={{ color: '#B42318', margin: '8px 0 0' }}>{err}</p>}
      <div style={{ position: 'relative', display: has ? 'block' : 'none', marginTop: 10 }}>
        <canvas ref={cv} onPointerDown={pick} aria-label="Foto. Tippe auf das Fell oder die Mähne." style={{ width: '100%', display: 'block', touchAction: 'manipulation', cursor: 'crosshair', background: '#CFE0FF' }} />
        {(['body', 'mane'] as const).map(k => pin[k] && cv.current && <span key={k} aria-hidden style={{ pointerEvents: 'none', position: 'absolute', left: `${(pin[k]![0] / cv.current.width) * 100}%`, top: `${(pin[k]![1] / cv.current.height) * 100}%`, width: 18, height: 18, marginLeft: -9, marginTop: -9, border: '3px solid #fff', outline: '2px solid #0A1440', background: hexCss(k === 'body' ? body : mane), borderRadius: '50%' }} />)}
      </div>
      {has && <div style={{ display: 'flex', gap: 6, margin: '10px 0' }}>{(['body', 'mane'] as const).map(k => <button key={k} className={`chip${mode === k ? ' sel' : ''}`} aria-pressed={mode === k} style={{ borderRadius: 0 }} onClick={() => setMode(k)}>{sw(k === 'body' ? body : mane)}{k === 'body' ? 'Fell' : 'Mähne und Schweif'}</button>)}</div>}
      {has && <p className="small muted" style={{ margin: '0 0 8px' }}>Tippe ins Foto auf {mode === 'body' ? 'das Fell, an einer Stelle ohne Schatten oder Glanz' : 'die Mähne'}.</p>}
      {!modelMode && <div style={{ margin: '8px 0' }}><b style={{ fontSize: 14 }}>Abzeichen</b>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 0' }}>
          <label className="small"><input type="checkbox" checked={blaze} onChange={e => setBlaze(e.target.checked)} /> Blesse</label>
          {lbl.map((l, i) => <label className="small" key={l}><input type="checkbox" checked={socks[i]} onChange={e => setSocks(socks.map((v, k) => (k === i ? e.target.checked : v)) as Socks)} /> Socke {l.toLowerCase()}</label>)}
        </div></div>}
      {!has && <div style={{ margin: '8px 0' }}><b style={{ fontSize: 14 }}>Oder ohne Foto</b><div className="small muted">Schliesse das Fenster und wähle eine Fellfarbe unter dem Pferd.</div></div>}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button className="btn" style={{ minHeight: 48, fontSize: 16 }} onClick={() => onApply(buildCoat(body, mane, blaze, socks))}>Übernehmen</button>
        <button className="btn outline" style={{ minHeight: 48, fontSize: 16 }} onClick={onClose}>Abbrechen</button>
      </div>
    </div></div>;
}
