import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { pickHorse, needsOf, allItems, productsByIds } from '@/lib/data';
import { q } from '@/lib/db';
import { rank, seasonOf } from '@/lib/rank';
import { recentVetAlert } from '@/lib/ask';
import FeedClient from './FeedClient';
export const dynamic = 'force-dynamic';
export default async function Feed({ searchParams }: { searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login'); if (!u.onboarded) redirect('/onboarding');
  const { horses, horse } = await pickHorse(u.id, searchParams.h); if (!horse) redirect('/onboarding?add=1');
  const needs = await needsOf(horse.id); const open = needs.filter(n => n.status === 'open').map(n => n.key);
  const fb = await q<{ item_id: string; kind: string }>('SELECT item_id,kind FROM feedback WHERE horse_id=$1', [horse.id]);
  const excluded = new Set(fb.filter(f => f.kind === 'not_relevant' || f.kind === 'already_solved').map(f => f.item_id));
  const saved = new Set(fb.filter(f => f.kind === 'saved').map(f => f.item_id));
  const items = await allItems(); const scored = rank(horse, open, items, excluded, seasonOf());
  for (const s of scored) await q('INSERT INTO recommendation_log(horse_id,item_id,score,components,reasons) VALUES($1,$2,$3,$4,$5)', [horse.id, s.item.id, s.score.toFixed(3), JSON.stringify(s.components), JSON.stringify(s.reasons)]);
  const paused = await recentVetAlert(horse.id);
  const prods = await productsByIds([...new Set(scored.flatMap(s => s.item.product_ids))]);
  const data = scored.map(s => ({ id: s.item.id, topic: s.item.topic, title: s.item.title, cover: (s.item as any).cover, kind: (s.item as any).kind, video: (s.item as any).video_url, poster: (s.item as any).poster_url, ai: (s.item as any).ai_assisted, reviewed: (s.item as any).reviewed, reasons: s.reasons, sources: (s.item as any).sources.length, saved: saved.has(s.item.id),
    product: !paused && s.item.product_ids[0] ? (prods.find(p => p.id === s.item.product_ids[0]) ? { id: s.item.product_ids[0], n: s.item.product_ids.length } : null) : null, hadProduct: s.item.product_ids.length > 0 }));
  return <FeedClient horse={{ id: horse.id, name: horse.name }} horses={horses.map(h => ({ id: h.id, name: h.name }))} items={data} season={seasonOf()} paused={paused} />;
}
