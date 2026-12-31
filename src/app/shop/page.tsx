import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { allProducts, pickHorse } from '@/lib/data';
import { recentVetAlert } from '@/lib/ask';
import { Pill, D, TabBar, BrandBar } from '@/components/Ui';
export const dynamic = 'force-dynamic';
const PARTNER: Record<string, string> = { eqx: 'EQX', 'felix-buehler': 'Felix Bühler' };
const CAT: Record<string, string> = { forage: 'Raufutter', muesli: 'Müesli', mash: 'Mash', oil: 'Öle', treat: 'Leckerli', mineral: 'Mineralfutter', supplement: 'Ergänzungsfutter' };
export default async function Shop({ searchParams }: { searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login');
  const { horse } = await pickHorse(u.id, searchParams.h);
  const paused = horse ? await recentVetAlert(horse.id) : false;
  const ps = (await allProducts()).filter(p => !p.is_sample);
  const groups = Object.keys(PARTNER).map(k => [k, ps.filter(p => p.partner === k)] as const).filter(g => g[1].length);
  return <main className="app">
    <BrandBar />
    <h1 className="h1">Partner-Shop</h1>
    <div style={{ margin: '4px 0 10px' }}><Pill kind="ad" icon={D.link}>Partner-Links</Pill></div>
    <p className="small muted">Diese Produkte stammen von unseren Partnern EQX und Felix Bühler. Wir erhalten möglicherweise eine Provision, wenn du über einen Link kaufst. Sie beeinflusst weder dein Feed-Ranking noch unsere Antworten. Das ist keine tierärztliche Beratung. Zeigt dein Pferd Beschwerden, ruf zuerst deine Tierärztin oder deinen Tierarzt an.</p>
    {paused ? <div className="card">Produktlinks sind nach deinem Tierarzt-Hinweis 24 Stunden pausiert.</div> : groups.map(([k, list]) => <section key={k}>
      <h2 style={{ fontSize: 17, marginTop: 20 }}>{PARTNER[k]}</h2>
      {list.map(p => <Link key={p.id} href={`/product/${p.id}?h=${horse?.id || ''}`} className="opt" style={{ textDecoration: 'none', color: 'inherit', minHeight: 56, justifyContent: 'space-between', gap: 10 }}>
        <span><b style={{ fontSize: 15 }}>{p.name}</b><br /><span className="small muted">{CAT[p.category] || p.category}{p.size_label ? ` · ${p.size_label}` : ''}</span></span>
        <span style={{ whiteSpace: 'nowrap' }}>CHF {Number(p.price_chf).toFixed(2)}</span></Link>)}
    </section>)}
    <p className="small muted" style={{ marginTop: 16 }}>Preise Stand 31.12.2026. Der Preis im Shop gilt.</p>
    <TabBar active="stable" horse={horse?.id} />
  </main>;
}
