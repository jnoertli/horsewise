import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { pickHorse, needsOf, allItems, WORK } from '@/lib/data';
import { q } from '@/lib/db';
import { NEED_LABEL } from '@/lib/rank';
import StableClient from './StableClient';
export const dynamic = 'force-dynamic';
export default async function Stable({ searchParams }: { searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login'); const { horse, horses } = await pickHorse(u.id, searchParams.h); if (!horse) redirect('/onboarding?add=1');
  const needs = await needsOf(horse.id);
  const saved = await q<{ item_id: string }>("SELECT item_id FROM feedback WHERE horse_id=$1 AND kind='saved'", [horse.id]);
  const items = await allItems(); const savedItems = saved.map(s => items.find(i => i.id === s.item_id)).filter(Boolean).map(i => ({ id: i!.id, title: i!.title }));
  return <StableClient horse={{ id: horse.id, name: horse.name, line: [horse.age && `${horse.age} Jahre`, ({ mare: 'Stute', gelding: 'Wallach', stallion: 'Hengst' } as any)[horse.sex || ''], horse.breed].filter(Boolean).join(' · '), height: horse.height_cm, weight: horse.weight_kg, est: horse.weight_estimated, work: WORK[horse.work_level]?.[0] || '', housing: horse.housing || '', feeds: horse.feeds }}
    horses={horses.map(h => ({ id: h.id, name: h.name }))} needs={needs.map(n => ({ id: n.id, label: NEED_LABEL[n.key] || n.key, status: n.status, source: n.source }))} saved={savedItems} email={u.email} />;
}
