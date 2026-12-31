import { Pool } from 'pg';
declare global { var __pool: Pool | undefined; }
export function pool(): Pool {
  if (!global.__pool) {
    const url = (process.env.DATABASE_URL || '').trim();
    if (!url) throw new Error('DATABASE_URL is empty or missing');
    global.__pool = new Pool({ connectionString: url, ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined, max: 8 });
  }
  return global.__pool;
}
export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> { return (await pool().query(text, params)).rows as T[]; }
export async function one<T = any>(text: string, params: any[] = []): Promise<T | null> { return (await q<T>(text, params))[0] ?? null; }
