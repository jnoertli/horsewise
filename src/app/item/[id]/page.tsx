import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { itemById, productsByIds } from '@/lib/data';
import { Pill, D, TabBar, Icon, COVERS } from '@/components/Ui';
export const dynamic = 'force-dynamic';
export default async function ItemPage({ params, searchParams }: { params: { id: string }; searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login');
  const it = await itemById(params.id); if (!it) notFound();
  const prods = await productsByIds(it.product_ids);
  return <main className="app">
    <Link className="link" href={`/feed?h=${searchParams.h || ''}`}><Icon d={D.back} size={18} color="#1F4D3A" /> Back to feed</Link>
    <div className="cover" style={{ background: COVERS[it.cover] || COVERS.spruce, height: 200 }}><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Pill kind="ai" icon={D.spark}>AI-assisted</Pill><Pill kind="draft">Draft: not vet reviewed</Pill></div><div className="t" style={{ top: 60 }}><small>{it.topic}</small><div>{it.title}</div></div></div>
    <div className="card">{it.body.map((p, i) => <p key={i} style={{ margin: i ? '10px 0 0' : 0 }}>{p}</p>)}</div>
    <h2 style={{ fontSize: 15 }}>Sources</h2>
    <ul className="small">{it.sources.map((s, i) => <li key={i}>{s.title}</li>)}</ul>
    {prods.map(p => <Link key={p.id} className="btn outline" style={{ marginTop: 8 }} href={`/product/${p.id}?h=${searchParams.h || ''}&item=${it.id}`}><Icon d={D.bag} color="#1F4D3A" /> {p.name}</Link>)}
    <p className="small muted">This is general information, not veterinary advice. If your horse seems unwell, call your vet.</p>
    <TabBar active="feed" horse={Number(searchParams.h) || undefined} />
  </main>;
}
