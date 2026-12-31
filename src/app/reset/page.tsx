'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { post, BrandBar } from '@/components/Ui';
function Form() {
  const token = useSearchParams().get('token') || ''; const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) { e.preventDefault(); setErr(''); setBusy(true); const r = await post('/api/reset', { token, password: pw }); setBusy(false); if (!r.ok) { setErr(r.error || 'Etwas ist schiefgelaufen.'); return; } setDone(true); }
  return <main className="app"><BrandBar />
    <h1 className="h1">Neues Passwort</h1>
    {done ? <><p>Dein Passwort ist geändert. Du kannst dich jetzt anmelden.</p><a className="btn" href="/login">Zur Anmeldung</a></>
    : <form onSubmit={go}><label className="lab" htmlFor="pw">Neues Passwort (mindestens 8 Zeichen)</label><input id="pw" className="input" type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} required />
      {err && <div className="err" role="alert">{err} {err.includes('Link') && <a href="/forgot">Neuen Link anfordern</a>}</div>}
      <button className="btn" disabled={busy || !token}>{busy ? 'Einen Moment…' : 'Passwort speichern'}</button></form>}
  </main>;
}
export default function Reset() { return <Suspense><Form /></Suspense>; }
