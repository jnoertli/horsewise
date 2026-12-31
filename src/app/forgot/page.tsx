'use client';
import { useState } from 'react';
import { post, BrandBar } from '@/components/Ui';
export default function Forgot() {
  const [email, setEmail] = useState(''); const [err, setErr] = useState(''); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) { e.preventDefault(); setErr(''); setBusy(true); const r = await post('/api/forgot', { email }); setBusy(false); if (!r.ok) { setErr(r.error || 'Etwas ist schiefgelaufen.'); return; } setSent(true); }
  return <main className="app"><BrandBar />
    <h1 className="h1">Passwort vergessen?</h1>
    {sent ? <><p>Wenn es zu dieser E-Mail ein Konto gibt, haben wir dir einen Link geschickt. Er gilt 60 Minuten. Schau auch im Spam-Ordner nach.</p><a className="btn" href="/login">Zurück zur Anmeldung</a></>
    : <form onSubmit={go}><p>Gib deine E-Mail ein. Wir schicken dir einen Link, mit dem du ein neues Passwort wählst.</p>
      <label className="lab" htmlFor="em">E-Mail</label><input id="em" className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'Einen Moment…' : 'Link senden'}</button>
      <a className="link" href="/login">Zurück zur Anmeldung</a></form>}
  </main>;
}
