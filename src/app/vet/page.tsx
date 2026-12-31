import Link from 'next/link';
import { Icon, D } from '@/components/Ui';
export default function Vet() {
  return <main className="app" style={{ background: '#fff' }}>
    <div className="vet"><div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, letterSpacing: '.08em', fontSize: 13 }}><Icon d={D.alert} color="#fff" />DRINGEND</div>
      <div className="serif" style={{ fontSize: 42, lineHeight: '44px', marginTop: 14 }}>Bitte ruf jetzt deine Tierärztin oder deinen Tierarzt an.</div>
      <p style={{ fontSize: 17 }}>Was du beschreibst, kann ernst sein. Ich kann es nicht beurteilen, aber Warten könnte es verschlimmern.</p></div>
    <div style={{ paddingTop: 20 }}>
      <a className="btn alarm" href="tel:" style={{ minHeight: 60, fontSize: 19 }}>Tierarztpraxis anrufen</a>
      <a className="btn outline" style={{ marginTop: 10 }} href="https://www.google.com/maps/search/Pferde+Tierarzt+Notfall+in+der+N%C3%A4he" target="_blank" rel="noreferrer">Notfall-Tierarzt finden</a>
      <h2 style={{ fontSize: 15, marginTop: 20 }}>Bis jemand da ist</h2>
      <p>Bleib bei deinem Pferd und halte es ruhig und an einem sicheren Ort.</p><p>Gib keine Medikamente, ausser deine Tierärztin oder dein Tierarzt sagt es.</p><p>Notiere, wann die Anzeichen begonnen haben, damit du es der Tierarztpraxis sagen kannst.</p>
      <p><span className="pill est" style={{ height: 'auto', padding: '4px 10px', whiteSpace: 'normal' }}>Wortlaut vor dem Start tierärztlich prüfen</span></p>
      <p className="small muted">Automatische Meldung eines KI-Assistenten. Sie ist keine Diagnose. Nach diesem Hinweis zeigen wir 24 Stunden lang keine Produkte.</p>
      <Link className="link" href="/feed">Ich habe mit der Tierarztpraxis gesprochen. Schliessen.</Link>
    </div></main>;
}
