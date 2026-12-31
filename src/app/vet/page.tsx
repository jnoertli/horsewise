import Link from 'next/link';
import { Icon, D } from '@/components/Ui';
export default function Vet() {
  return <main className="app" style={{ background: '#fff' }}>
    <div className="vet"><div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, letterSpacing: '.08em', fontSize: 13 }}><Icon d={D.alert} color="#fff" />URGENT</div>
      <div className="serif" style={{ fontSize: 42, lineHeight: '44px', marginTop: 14 }}>Please call your vet now.</div>
      <p style={{ fontSize: 17 }}>What you describe can be serious. I cannot diagnose it, but waiting could make it worse.</p></div>
    <div style={{ paddingTop: 20 }}>
      <a className="btn alarm" href="tel:" style={{ minHeight: 60, fontSize: 19 }}>Call my vet</a>
      <a className="btn outline" style={{ marginTop: 10 }} href="https://www.google.com/maps/search/emergency+equine+vet+near+me" target="_blank" rel="noreferrer">Find an emergency vet</a>
      <h2 style={{ fontSize: 15, marginTop: 20 }}>While you wait</h2>
      <p>Stay with your horse and keep it calm and safe.</p><p>Do not give any medication unless your vet tells you to.</p><p>Note when the signs started, so you can tell your vet.</p>
      <p><span className="pill est">Wording to be reviewed by a vet before launch</span></p>
      <p className="small muted">Automatic message from an AI assistant. It is not a diagnosis. No products are shown for 24 hours after this alert.</p>
      <Link className="link" href="/feed">I have spoken to my vet. Close this.</Link>
    </div></main>;
}
