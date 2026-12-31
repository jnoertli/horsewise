'use client';
import { useState } from 'react';
import { Icon, D, Pill, post } from '@/components/Ui';
import { Logo } from '@/components/Logo';
const LEVELS = [['hobby', 'Hobby rider', 'Fun and fitness'], ['amateur', 'Ambitious amateur', 'Regular training, some competing'], ['pro', 'Professional', 'Riding or training is my job']];
const WORK = [['rest', 'Resting or very light', 'Walks, a few times a week'], ['light', 'Light', '1 to 3 sessions a week'], ['medium', 'Medium', '4 to 5 sessions a week'], ['intense', 'Intense', 'Daily, or competing']];
const HOUSING = [['box', 'Box, with turnout', ''], ['paddock', 'Paddock or paddock paradise', ''], ['mixed', 'Mixed', 'Box in winter, field in summer']];
const FEEDS = ['hay', 'grass', 'pellets', 'muesli', 'mash'];
const NEEDS: [string, string][] = [['winter_condition', 'Winter condition'], ['weight_mgmt', 'Weight management'], ['coat', 'Coat shine'], ['hydration', 'Hydration'], ['picky', 'Picky eater'], ['forage', 'Forage choice'], ['cost', 'Feed costs'], ['energy', 'Show-day energy']];
const STEPS = 6;
export default function Onboarding({ adding }: { adding: boolean }) {
  const [step, setStep] = useState(adding ? 1 : 0);
  const [f, setF] = useState<any>({ userName: '', level: 'amateur', horseName: '', sex: 'mare', age: '', breed: '', height: '', weight: '', work: 'medium', housing: 'box', feeds: ['hay'], needs: [] as string[], consentPersonalisation: false, consentMarketing: false });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const tog = (k: string, v: string) => set(k, f[k].includes(v) ? f[k].filter((x: string) => x !== v) : [...f[k], v]);
  const name = f.horseName.trim() || 'your horse';
  async function finish() {
    setErr(''); if (!f.consentPersonalisation) { setErr('To personalise your feed, please tick the first box. It is the only one needed.'); return; }
    setBusy(true); const r = await post('/api/onboarding', f); setBusy(false);
    if (r.redFlag) { window.location.href = '/vet?s=onboarding'; return; }
    if (!r.ok) { setErr(r.error || 'Something went wrong.'); return; } window.location.href = `/feed?h=${r.horseId}`;
  }
  const next = () => { setErr(''); if (step === 1 && !f.horseName.trim()) { setErr('Please give your horse a name, or skip to the feed later.'); return; } setStep(step + 1); };
  const Opt = ({ sel, on, a, b }: { sel: boolean; on: () => void; a: string; b?: string }) => <button type="button" className={`opt${sel ? ' sel' : ''}`} onClick={on} aria-pressed={sel}><span><b style={{ color: 'inherit' }}>{a}</b>{b && <span>{b}</span>}</span>{sel && <Icon d={D.check} color="#1536B8" sw={2.6} />}</button>;
  return <main className="app" style={{ paddingBottom: 40 }}>
    <div className="brandbar"><Logo width={170} tone="on-blue" small /></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 48 }}>
      {step > (adding ? 1 : 0) ? <button aria-label="Back" onClick={() => setStep(step - 1)} className="round" style={{ margin: 0 }}><Icon d={D.back} /></button> : <span style={{ width: 48 }} />}
      <div style={{ flex: 1 }}><div className="small muted" style={{ fontWeight: 600, marginBottom: 5 }}>Step {step + 1} of {STEPS}</div><div style={{ height: 6, borderRadius: 0, background: '#CFE0FF' }}><div style={{ width: `${((step + 1) / STEPS) * 100}%`, height: 6, borderRadius: 0, background: '#1536B8' }} /></div></div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '14px 0 4px' }}><span style={{ fontWeight: 600, fontSize: 14 }}>Stable assistant</span><Pill kind="ai" icon={D.spark}>AI</Pill></div>
    {step === 0 && <><h1 className="h1">Which sounds most like you?</h1><label className="lab" htmlFor="un">Your first name (optional)</label><input id="un" className="input" value={f.userName} onChange={e => set('userName', e.target.value)} />{LEVELS.map(([k, a, b]) => <Opt key={k} sel={f.level === k} on={() => set('level', k)} a={a} b={b} />)}<p className="small muted">Why I ask: it helps me pick the right level of detail.</p></>}
    {step === 1 && <><h1 className="h1">Tell me about your horse</h1><label className="lab" htmlFor="hn">Name</label><input id="hn" className="input" value={f.horseName} onChange={e => set('horseName', e.target.value)} maxLength={40} />
      <div style={{ display: 'flex', gap: 8 }}>{['mare', 'gelding', 'stallion'].map(s => <button key={s} type="button" className={`chip${f.sex === s ? ' sel' : ''}`} onClick={() => set('sex', s)} aria-pressed={f.sex === s}>{s}</button>)}</div>
      <label className="lab" htmlFor="ag">Age (years)</label><input id="ag" className="input" inputMode="numeric" value={f.age} onChange={e => set('age', e.target.value)} />
      <label className="lab" htmlFor="br">Breed (optional)</label><input id="br" className="input" value={f.breed} onChange={e => set('breed', e.target.value)} />
      <label className="lab" htmlFor="ht">Height in cm (optional)</label><input id="ht" className="input" inputMode="numeric" value={f.height} onChange={e => set('height', e.target.value)} />
      <label className="lab" htmlFor="wt">Weight in kg (optional, I estimate it if you skip)</label><input id="wt" className="input" inputMode="numeric" value={f.weight} onChange={e => set('weight', e.target.value)} />
      <p className="small muted">Why I ask: size, age and breed change what a horse needs.</p></>}
    {step === 2 && <><h1 className="h1">How much work does {name} do in a normal week?</h1>{WORK.map(([k, a, b]) => <Opt key={k} sel={f.work === k} on={() => set('work', k)} a={a} b={b} />)}<p className="small muted">Why I ask: the amount of work changes how much energy a horse needs.</p></>}
    {step === 3 && <><h1 className="h1">Where does {name} live, and what does {name} eat?</h1>{HOUSING.map(([k, a, b]) => <Opt key={k} sel={f.housing === k} on={() => set('housing', k)} a={a} b={b} />)}<div className="lab">Feeds (pick any)</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{FEEDS.map(x => <button key={x} type="button" className={`chip${f.feeds.includes(x) ? ' sel' : ''}`} onClick={() => tog('feeds', x)} aria-pressed={f.feeds.includes(x)}>{x}</button>)}</div></>}
    {step === 4 && <><h1 className="h1">Anything you would like to improve for {name}?</h1><p className="muted" style={{ fontSize: 14 }}>Pick any that fit.</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{NEEDS.map(([k, l]) => <button key={k} type="button" className={`chip${f.needs.includes(k) ? ' sel' : ''}`} onClick={() => tog('needs', k)} aria-pressed={f.needs.includes(k)}>{l}</button>)}</div>
      <p className="small muted" style={{ marginTop: 14 }}>I can help with feeding, forage and everyday care. I cannot diagnose illness or advise on medication. If something looks wrong, call your vet.</p></>}
    {step === 5 && <><h1 className="h1">Here is what I understood</h1>
      <div className="card"><b>You</b><div>{f.userName || 'You'}, {LEVELS.find(l => l[0] === f.level)?.[1].toLowerCase()}.</div></div>
      <div className="card"><b>{name}</b><div style={{ fontSize: 15 }}>{[f.age && `${f.age} years`, f.sex, f.breed, f.height && `${f.height} cm`].filter(Boolean).join(' · ')}</div><div style={{ fontSize: 15 }}>Work: {WORK.find(w => w[0] === f.work)?.[1]} · Lives: {HOUSING.find(w => w[0] === f.housing)?.[1]} · Eats: {f.feeds.join(', ') || 'not set'}</div><div style={{ fontSize: 15 }}>Working on: {f.needs.map((k: string) => NEEDS.find(n => n[0] === k)?.[1]).join(', ') || 'nothing specific'}</div></div>
      <div className="card" style={{ fontSize: 14 }}><Icon d={D.lock} size={16} color="#3A4470" /> Health details: not collected in this version.</div>
      <label style={{ display: 'flex', gap: 10, minHeight: 44, alignItems: 'flex-start', margin: '8px 0' }}><input type="checkbox" checked={f.consentPersonalisation} onChange={e => set('consentPersonalisation', e.target.checked)} style={{ width: 22, height: 22, flex: 'none', marginTop: 2 }} /><span style={{ fontSize: 14 }}>Use what I told you to personalise my feed. (needed)</span></label>
      <label style={{ display: 'flex', gap: 10, minHeight: 44, alignItems: 'flex-start', margin: '8px 0' }}><input type="checkbox" checked={f.consentMarketing} onChange={e => set('consentMarketing', e.target.checked)} style={{ width: 22, height: 22, flex: 'none', marginTop: 2 }} /><span style={{ fontSize: 14 }}>Send me occasional updates. (optional)</span></label></>}
    {err && <div className="err" role="alert">{err}</div>}
    <div style={{ marginTop: 16 }}>{step < STEPS - 1 ? <button className="btn" onClick={next}>Continue</button> : <button className="btn" onClick={finish} disabled={busy}>{busy ? 'One moment…' : 'That is right, show my feed'}</button>}</div>
  </main>;
}
