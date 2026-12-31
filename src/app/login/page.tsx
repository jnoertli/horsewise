'use client';
import { useState } from 'react';
import { Mark, post } from '@/components/Ui';
export default function Login() {
  const [mode, setMode] = useState<'login' | 'signup'>('signup'); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [age, setAge] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) { e.preventDefault(); setErr(''); setBusy(true); const r = await post(mode === 'signup' ? '/api/signup' : '/api/login', { email, password: pw, age18: age }); setBusy(false); if (!r.ok) { setErr(r.error || 'Something went wrong.'); return; } window.location.href = '/'; }
  return <main className="app" style={{ paddingTop: 56 }}>
    <Mark /><div className="serif" style={{ fontSize: 56, lineHeight: '56px', margin: '12px 0' }}>horsewise</div>
    <p style={{ fontSize: 18 }}>Hi, I am your stable assistant. I am an AI, not a vet. A few quick questions so your feed fits your horse. About 3 minutes, and you can skip anything.</p>
    <form onSubmit={go}>
      <label className="lab" htmlFor="em">Email</label><input id="em" className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <label className="lab" htmlFor="pw">Password (8+ characters)</label><input id="pw" className="input" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={pw} onChange={e => setPw(e.target.value)} required />
      {mode === 'signup' && <label style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '4px 0 12px', minHeight: 44 }}><input type="checkbox" checked={age} onChange={e => setAge(e.target.checked)} style={{ width: 22, height: 22 }} /><span>I am 18 or older.</span></label>}
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Log in'}</button>
    </form>
    <button className="link" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setErr(''); }}>{mode === 'signup' ? 'I already have an account' : 'Create a new account'}</button>
    <p className="small muted">Working title. Content, sellers and prices in this early version are sample data.</p>
  </main>;
}
