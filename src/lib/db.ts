import { Pool } from 'pg';
import { ensureSchema } from './migrate';
declare global { var __pool: Pool | undefined; var __ready: Promise<void> | undefined; }
export function pool(): Pool {
  if (!global.__pool) {
    const url = (process.env.DATABASE_URL || '').trim();
    if (!url) throw new Error('DATABASE_URL is empty or missing');
    global.__pool = new Pool({ connectionString: url, ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined, max: 8, connectionTimeoutMillis: 8000 });
  }
  return global.__pool;
}
// Tables are created on first use, so a failed or skipped start-up migration cannot leave the app without a schema.
function ready(): Promise<void> {
  if (!global.__ready) global.__ready = ensureSchema(pool()).catch(e => { global.__ready = undefined; throw e; });
  return global.__ready;
}
export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> { await ready(); return (await pool().query(text, params)).rows as T[]; }
export async function one<T = any>(text: string, params: any[] = []): Promise<T | null> { return (await q<T>(text, params))[0] ?? null; }
