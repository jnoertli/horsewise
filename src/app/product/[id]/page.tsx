import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { productById, productsByIds, pickHorse } from '@/lib/data';
import { recentVetAlert } from '@/lib/ask';
import { Pill, D, Icon, TabBar, BrandBar } from '@/components/Ui';
import Go from './Go';
export const dynamic = 'force-dynamic';
export default async function ProductPage({ params, searchParams }: { params: { id: string }; searchParams: { h?: string; item?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login');
  const p = await productById(params.id); if (!p) notFound();
  const { horse } = await pickHorse(u.id, searchParams.h);
  if (horse && await recentVetAlert(horse.id)) redirect(`/feed?h=${horse.id}`);
  const alts = await productsByIds(p.alt_ids);
  const back = searchParams.item ? `/item/${searchParams.item}?h=${horse?.id || ''}` : `/feed?h=${horse?.id || ''}`;
  return <main className="app">
    <BrandBar />
    <Link className="link" href={back}><Icon d={D.back} size={18} color="#1536B8" /> Zurück</Link>
    <h1 className="h1" style={{ marginBottom: 2 }}>{p.name}</h1>
    <div className="small muted">{p.brand && p.brand !== p.seller ? `${p.brand} · ` : ''}Verkauf durch {p.seller}, Schweiz · {p.is_sample ? <span className="pill sample">Musterprodukt</span> : <span className="pill ns">Partner: {p.seller}</span>}</div>
    <div style={{ margin: '8px 0 2px' }}><span className="serif" style={{ fontSize: 34 }}>CHF {Number(p.price_chf).toFixed(2)}</span>{p.size_label && <span className="muted" style={{ fontSize: 14 }}> · {p.size_label}</span>}{p.per_day_chf && <span className="muted" style={{ fontSize: 14 }}> · CHF {Number(p.per_day_chf).toFixed(2)} pro Tag bei der Etikettenmenge</span>}</div>
    {p.price_checked && <div className="small muted">Preis Stand {p.price_checked}. Der Preis im Shop gilt.</div>}
    <div style={{ margin: '6px 0' }}><Pill kind="ad" icon={D.link}>Partner-Link</Pill></div>
    <h2 style={{ fontSize: 15 }}>{p.is_sample ? `Warum es zu ${horse?.name || 'deinem Pferd'} passt` : 'Das wissen wir über das Produkt'}</h2>
    {p.fit_reasons.map((f, i) => <div className="fit" key={i}><Icon d={D.check} size={18} color="#1536B8" sw={2.6} /><span><b>{f.t}</b> {f.src}</span></div>)}
    <h2 style={{ fontSize: 15 }}>Gründe, es nicht zu kaufen</h2>
    {p.not_reasons.map((t, i) => <div className="nob" key={i}><Icon d={D.info} size={18} color="#3A4470" /><span>{t}</span></div>)}
    {alts.length > 0 && <><h2 style={{ fontSize: 15 }}>Alternativen</h2>{alts.map(a => <Link key={a.id} href={`/product/${a.id}?h=${horse?.id || ''}&item=${searchParams.item || ''}`} className="opt" style={{ textDecoration: 'none', color: 'inherit', minHeight: 48 }}><b style={{ fontSize: 15 }}>{a.name}</b><span>CHF {Number(a.price_chf).toFixed(2)}</span></Link>)}</>}
    <Go productId={p.id} seller={p.seller} name={p.name} url={p.url} />
    <TabBar active="feed" horse={horse?.id} />
  </main>;
}
