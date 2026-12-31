'use client';
import { useState } from 'react';
import { Icon, D, Pill, post } from '@/components/Ui';
import { Logo } from '@/components/Logo';
const LEVELS = [['hobby', 'Freizeitreiterin / Freizeitreiter', 'Spass und Fitness'], ['amateur', 'Ambitionierte Amateurin / Amateur', 'Regelmässiges Training, ab und zu Turnier'], ['pro', 'Profi', 'Reiten oder Ausbilden ist mein Beruf']];
const WORK = [['rest', 'Ruhe oder sehr leicht', 'Spaziergänge, ein paar Mal pro Woche'], ['light', 'Leicht', '1 bis 3 Einheiten pro Woche'], ['medium', 'Mittel', '4 bis 5 Einheiten pro Woche'], ['intense', 'Intensiv', 'Täglich oder Turniersport']];
const HOUSING = [['box', 'Box mit Auslauf', ''], ['paddock', 'Paddock oder Paddock Paradise', ''], ['mixed', 'Gemischt', 'Im Winter Box, im Sommer Weide']];
const FEEDS: [string, string][] = [['hay', 'Heu'], ['grass', 'Gras'], ['pellets', 'Pellets'], ['muesli', 'Müesli'], ['mash', 'Mash']];
const NEEDS: [string, string][] = [['winter_condition', 'Kondition im Winter'], ['weight_mgmt', 'Gewicht im Griff'], ['coat', 'Fellglanz'], ['hydration', 'Wasseraufnahme'], ['picky', 'Heikler Fresser'], ['forage', 'Raufutter-Wahl'], ['cost', 'Futterkosten'], ['energy', 'Energie am Turniertag']];
const STEPS = 6;
export default function Onboarding({ adding }: { adding: boolean }) {
  const [step, setStep] = useState(adding ? 1 : 0);
  const [f, setF] = useState<any>({ userName: '', level: 'amateur', horseName: '', sex: 'mare', age: '', breed: '', height: '', weight: '', work: 'medium', housing: 'box', feeds: ['hay'], needs: [] as string[], consentPersonalisation: false, consentMarketing: false });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const tog = (k: string, v: string) => set(k, f[k].includes(v) ? f[k].filter((x: string) => x !== v) : [...f[k], v]);
  const name = f.horseName.trim() || 'dein Pferd';
  async function finish() {
    setErr(''); if (!f.consentPersonalisation) { setErr('Um deinen Feed zu personalisieren, hake bitte das erste Kästchen an. Es ist das einzige, das nötig ist.'); return; }
    setBusy(true); const r = await post('/api/onboarding', f); setBusy(false);
    if (r.redFlag) { window.location.href = '/vet?s=onboarding'; return; }
    if (!r.ok) { setErr(r.error || 'Etwas ist schiefgelaufen.'); return; } window.location.href = `/feed?h=${r.horseId}`;
  }
  const next = () => { setErr(''); if (step === 1 && !f.horseName.trim()) { setErr('Bitte gib deinem Pferd einen Namen.'); return; } setStep(step + 1); };
  const Opt = ({ sel, on, a, b }: { sel: boolean; on: () => void; a: string; b?: string }) => <button type="button" className={`opt${sel ? ' sel' : ''}`} onClick={on} aria-pressed={sel}><span><b style={{ color: 'inherit' }}>{a}</b>{b && <span>{b}</span>}</span>{sel && <Icon d={D.check} color="#1536B8" sw={2.6} />}</button>;
  return <main className="app" style={{ paddingBottom: 40 }}>
    <div className="brandbar"><Logo width={170} tone="on-blue" small /></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 48 }}>
      {step > (adding ? 1 : 0) ? <button aria-label="Zurück" onClick={() => setStep(step - 1)} className="round" style={{ margin: 0 }}><Icon d={D.back} /></button> : <span style={{ width: 48 }} />}
      <div style={{ flex: 1 }}><div className="small muted" style={{ fontWeight: 600, marginBottom: 5 }}>Schritt {step + 1} von {STEPS}</div><div style={{ height: 6, borderRadius: 0, background: '#CFE0FF' }}><div style={{ width: `${((step + 1) / STEPS) * 100}%`, height: 6, borderRadius: 0, background: '#1536B8' }} /></div></div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '14px 0 4px' }}><span style={{ fontWeight: 600, fontSize: 14 }}>Stall-Assistent</span><Pill kind="ai" icon={D.spark}>KI</Pill></div>
    {step === 0 && <><h1 className="h1">Was passt am besten zu dir?</h1><label className="lab" htmlFor="un">Dein Vorname (freiwillig)</label><input id="un" className="input" value={f.userName} onChange={e => set('userName', e.target.value)} />{LEVELS.map(([k, a, b]) => <Opt key={k} sel={f.level === k} on={() => set('level', k)} a={a} b={b} />)}<p className="small muted">Warum ich frage: So wähle ich den passenden Detailgrad.</p></>}
    {step === 1 && <><h1 className="h1">Erzähl mir von deinem Pferd</h1><label className="lab" htmlFor="hn">Name</label><input id="hn" className="input" value={f.horseName} onChange={e => set('horseName', e.target.value)} maxLength={40} />
      <div style={{ display: 'flex', gap: 8 }}>{[['mare', 'Stute'], ['gelding', 'Wallach'], ['stallion', 'Hengst']].map(([s, l]) => <button key={s} type="button" className={`chip${f.sex === s ? ' sel' : ''}`} onClick={() => set('sex', s)} aria-pressed={f.sex === s}>{l}</button>)}</div>
      <label className="lab" htmlFor="ag">Alter (Jahre)</label><input id="ag" className="input" inputMode="numeric" value={f.age} onChange={e => set('age', e.target.value)} />
      <label className="lab" htmlFor="br">Rasse (freiwillig)</label><input id="br" className="input" value={f.breed} onChange={e => set('breed', e.target.value)} />
      <label className="lab" htmlFor="ht">Stockmass in cm (freiwillig)</label><input id="ht" className="input" inputMode="numeric" value={f.height} onChange={e => set('height', e.target.value)} />
      <label className="lab" htmlFor="wt">Gewicht in kg (freiwillig, sonst schätze ich es)</label><input id="wt" className="input" inputMode="numeric" value={f.weight} onChange={e => set('weight', e.target.value)} />
      <p className="small muted">Warum ich frage: Grösse, Alter und Rasse verändern, was ein Pferd braucht.</p></>}
    {step === 2 && <><h1 className="h1">Wie viel Arbeit leistet {name} in einer normalen Woche?</h1>{WORK.map(([k, a, b]) => <Opt key={k} sel={f.work === k} on={() => set('work', k)} a={a} b={b} />)}<p className="small muted">Warum ich frage: Die Arbeit bestimmt, wie viel Energie ein Pferd braucht.</p></>}
    {step === 3 && <><h1 className="h1">Wo lebt {name}, und was frisst {name}?</h1>{HOUSING.map(([k, a, b]) => <Opt key={k} sel={f.housing === k} on={() => set('housing', k)} a={a} b={b} />)}<div className="lab">Futter (beliebig viele)</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{FEEDS.map(([x, l]) => <button key={x} type="button" className={`chip${f.feeds.includes(x) ? ' sel' : ''}`} onClick={() => tog('feeds', x)} aria-pressed={f.feeds.includes(x)}>{l}</button>)}</div></>}
    {step === 4 && <><h1 className="h1">Möchtest du bei {name} etwas verbessern?</h1><p className="muted" style={{ fontSize: 14 }}>Wähle, was passt.</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{NEEDS.map(([k, l]) => <button key={k} type="button" className={`chip${f.needs.includes(k) ? ' sel' : ''}`} onClick={() => tog('needs', k)} aria-pressed={f.needs.includes(k)}>{l}</button>)}</div>
      <p className="small muted" style={{ marginTop: 14 }}>Ich helfe bei Fütterung, Raufutter und Alltagspflege. Ich kann keine Krankheiten erkennen und nichts zu Medikamenten raten. Wenn etwas nicht stimmt, ruf deine Tierärztin oder deinen Tierarzt an.</p></>}
    {step === 5 && <><h1 className="h1">Das habe ich verstanden</h1>
      <div className="card"><b>Du</b><div>{f.userName ? `${f.userName}, ` : ''}{LEVELS.find(l => l[0] === f.level)?.[1]}.</div></div>
      <div className="card"><b>{name}</b><div style={{ fontSize: 15 }}>{[f.age && `${f.age} Jahre`, ({ mare: 'Stute', gelding: 'Wallach', stallion: 'Hengst' } as any)[f.sex], f.breed, f.height && `${f.height} cm`].filter(Boolean).join(' · ')}</div><div style={{ fontSize: 15 }}>Arbeit: {WORK.find(w => w[0] === f.work)?.[1]} · Haltung: {HOUSING.find(w => w[0] === f.housing)?.[1]} · Frisst: {f.feeds.map((x: string) => FEEDS.find(y => y[0] === x)?.[1]).join(', ') || 'nicht angegeben'}</div><div style={{ fontSize: 15 }}>Ziel: {f.needs.map((k: string) => NEEDS.find(n => n[0] === k)?.[1]).join(', ') || 'nichts Bestimmtes'}</div></div>
      <div className="card" style={{ fontSize: 14 }}><Icon d={D.lock} size={16} color="#3A4470" /> Gesundheitsangaben: In dieser Version erfassen wir keine.</div>
      <label style={{ display: 'flex', gap: 10, minHeight: 44, alignItems: 'flex-start', margin: '8px 0' }}><input type="checkbox" checked={f.consentPersonalisation} onChange={e => set('consentPersonalisation', e.target.checked)} style={{ width: 22, height: 22, flex: 'none', marginTop: 2 }} /><span style={{ fontSize: 14 }}>Meine Angaben verwenden, um meinen Feed zu personalisieren. (nötig)</span></label>
      <label style={{ display: 'flex', gap: 10, minHeight: 44, alignItems: 'flex-start', margin: '8px 0' }}><input type="checkbox" checked={f.consentMarketing} onChange={e => set('consentMarketing', e.target.checked)} style={{ width: 22, height: 22, flex: 'none', marginTop: 2 }} /><span style={{ fontSize: 14 }}>Schick mir gelegentlich Neuigkeiten. (freiwillig)</span></label></>}
    {err && <div className="err" role="alert">{err}</div>}
    <div style={{ marginTop: 16 }}>{step < STEPS - 1 ? <button className="btn" onClick={next}>Weiter</button> : <button className="btn" onClick={finish} disabled={busy}>{busy ? 'Einen Moment…' : 'Stimmt, zeig mir meinen Feed'}</button>}</div>
  </main>;
}
