import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { itemById, productsByIds } from '@/lib/data';
import { Pill, D, TabBar, Icon, BrandBar, coverClass, coverHorse } from '@/components/Ui';
import { Horse } from '@/components/Logo';
import VideoCard from '@/components/VideoCard';
export const dynamic = 'force-dynamic';
export default async function ItemPage({ params, searchParams }: { params: { id: string }; searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login');
  const it = await itemById(params.id); if (!it) notFound();
  const prods = await productsByIds(it.product_ids);
  return <main className="app">
    <BrandBar />
    <Link className="link" href={`/feed?h=${searchParams.h || ''}`}><Icon d={D.back} size={18} color="#1536B8" /> Zurück zum Feed</Link>
    {it.kind === 'video' && it.video_url ? <><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0' }}><Pill kind="ns">{it.topic.split(' · ')[0]}</Pill>{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div><VideoCard src={it.video_url} poster={it.poster_url} title={it.title} /><h1 className="h1" style={{ marginTop: 12 }}>{it.title}</h1><h2 style={{ fontSize: 15 }}>Als Text</h2></> :
    it.kind === 'image' && it.poster_url ? <><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0' }}><Pill kind="ns">{it.topic.split(' · ')[0]}</Pill>{it.ai_assisted && <Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill>}{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div><img src={it.poster_url} alt={it.title} style={{ width: '100%', maxHeight: 460, objectFit: 'cover', display: 'block' }} /><h1 className="h1" style={{ marginTop: 12 }}>{it.title}</h1></> :
    <div className={`cover ${coverClass(it.cover)}`} style={{ height: 200 }}><div className="horse"><Horse size={90} color={coverHorse(it.cover)} /></div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{it.ai_assisted && <Pill kind="ai" icon={D.spark}>KI-unterstützt</Pill>}{!it.reviewed && <Pill kind="draft">Entwurf: nicht tierärztlich geprüft</Pill>}</div><div className="t" style={{ top: 60 }}><small>{it.topic}</small><div>{it.title}</div></div></div>
    }
    <div className="card">{it.body.map((p, i) => <p key={i} style={{ margin: i ? '10px 0 0' : 0 }}>{p}</p>)}</div>
    <h2 style={{ fontSize: 15 }}>Quellen</h2>
    <ul className="small">{it.sources.map((s, i) => <li key={i}>{/^https:\/\//.test(s.url || '') ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}</li>)}</ul>
    {prods.map(p => <Link key={p.id} className="btn outline" style={{ marginTop: 8 }} href={`/product/${p.id}?h=${searchParams.h || ''}&item=${it.id}`}><Icon d={D.bag} color="#1536B8" /> {p.name}</Link>)}
    <p className="small muted">Das ist allgemeine Information und keine tierärztliche Beratung. Wirkt dein Pferd krank, ruf deine Tierärztin oder deinen Tierarzt an.</p>
    <TabBar active="feed" horse={Number(searchParams.h) || undefined} />
  </main>;
}
