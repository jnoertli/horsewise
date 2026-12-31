'use client';
import { useState } from 'react';
import { post } from '@/components/Ui';
import { Logo } from '@/components/Logo';
export default function Login() {
  const [mode, setMode] = useState<'login' | 'signup'>('signup'); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [age, setAge] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) { e.preventDefault(); setErr(''); setBusy(true); const r = await post(mode === 'signup' ? '/api/signup' : '/api/login', { email, password: pw, age18: age }); setBusy(false); if (!r.ok) { setErr(r.error || 'Etwas ist schiefgelaufen.'); return; } window.location.href = '/'; }
  return <main className="app">
    <div className="hero"><Logo width={300} tone="on-blue" /><div className="display" style={{ fontSize: 40, lineHeight: '40px', marginTop: 28 }}>Pferdewissen, <span style={{ color: '#FFD21F' }}>das stimmt.</span></div><p style={{ fontSize: 17, marginBottom: 0 }}>Hoi, ich bin dein Stall-Assistent. Ich bin eine KI, keine Tierärztin. Ein paar kurze Fragen, damit dein Feed zu deinem Pferd passt. Rund 3 Minuten, und du kannst alles überspringen.</p></div>
    <div style={{ height: 20 }} />
    <form onSubmit={go}>
      <label className="lab" htmlFor="em">E-Mail</label><input id="em" className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <label className="lab" htmlFor="pw">Passwort (mindestens 8 Zeichen)</label><input id="pw" className="input" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={pw} onChange={e => setPw(e.target.value)} required />
      {mode === 'signup' && <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '4px 0 12px', minHeight: 44 }}><input type="checkbox" checked={age} onChange={e => setAge(e.target.checked)} style={{ width: 22, height: 22 }} /><span>Ich bin mindestens 18 Jahre alt.</span></label>}
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'Einen Moment…' : mode === 'signup' ? 'Konto erstellen' : 'Anmelden'}</button>
    </form>
    {mode === 'login' && <a className="link" href="/forgot" style={{ display: 'inline-block' }}>Passwort vergessen?</a>}
    <button className="link" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setErr(''); }}>{mode === 'signup' ? 'Ich habe schon ein Konto' : 'Neues Konto erstellen'}</button>
    <p className="small muted">Frühe Version. Beiträge sind Entwürfe und noch nicht tierärztlich geprüft. Produkte stammen von unseren Partnern EQX und Felix Bühler.</p>
  </main>;
}
