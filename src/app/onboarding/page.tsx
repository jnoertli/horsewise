import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import Onboarding from './Onboarding';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { add?: string } }) {
  const u = await currentUser(); if (!u) redirect('/login');
  if (u.onboarded && !searchParams.add) redirect('/feed');
  return <Onboarding adding={!!searchParams.add && u.onboarded} />;
}
