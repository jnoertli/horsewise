import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export default async function Home() {
  let u = null;
  try { u = await currentUser(); } catch (e: any) {
    return <main className="app" style={{ paddingTop: 48 }}><h1 className="h1">Fast geschafft</h1>
      <p>Die App läuft, erreicht aber ihre Datenbank nicht.</p>
      <div className="card"><b>Fix on Railway</b><ol><li>Open the <b>The Equinsider</b> web service, then <b>Variables</b>.</li><li>Add a variable named <code>DATABASE_URL</code>.</li><li>Pick the reference to your Postgres service: <code>{'${{Postgres.DATABASE_URL}}'}</code>.</li><li>Starte neu (Redeploy).</li></ol></div>
      <p className="small muted">Technische Angabe: {String(e?.message || e).slice(0, 120)}. Siehe <a href="/health">/health</a>.</p></main>;
  }
  if (!u) redirect('/login'); redirect(u.onboarded ? '/feed' : '/onboarding');
}
