import { redirect } from 'next/navigation'; import { currentUser } from '@/lib/auth'; import { isAdminEmail } from '@/lib/admin';
import { adminItems } from '@/lib/data'; import { lastSync, bufferConfigured } from '@/lib/buffer'; import AdminClient from './AdminClient';
export const dynamic = 'force-dynamic'; export const metadata = { title: 'Redaktion · The Equinsider' };
export default async function Page() {
  const u = await currentUser(); if (!u) redirect('/login'); 
  if (!isAdminEmail(u.email)) return <main className="page"><h1>Kein Zugriff</h1><p className="muted">Diese Seite ist nur für die Redaktion. Trage deine E-Mail in der Railway-Variable <code>ADMIN_EMAILS</code> ein.</p></main>;
  const items = await adminItems(); const sync = await lastSync();
  return <AdminClient items={JSON.parse(JSON.stringify(items))} sync={sync} configured={bufferConfigured()} />;
}
