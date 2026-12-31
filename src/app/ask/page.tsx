import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { pickHorse } from '@/lib/data';
import { q } from '@/lib/db';
import { recentVetAlert } from '@/lib/ask';
import AskClient from './AskClient';
export const dynamic = 'force-dynamic';
export default async function Ask({ searchParams }: { searchParams: { h?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login'); const { horse } = await pickHorse(u.id, searchParams.h); if (!horse) redirect('/onboarding?add=1');
  const msgs = await q<{ id: number; role: string; text: string; sources: { title: string }[]; product_id: string | null }>('SELECT id,role,text,sources,product_id FROM messages WHERE horse_id=$1 ORDER BY id DESC LIMIT 20', [horse.id]);
  return <AskClient horse={{ id: horse.id, name: horse.name }} msgs={msgs.reverse()} paused={await recentVetAlert(horse.id)} />;
}
