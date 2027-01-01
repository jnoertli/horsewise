import { q, one } from './db';
import type { Horse, Item } from './rank';
export type Product = { id: string; name: string; size_label: string; seller: string; price_chf: string; per_day_chf: string | null; category: string; need_keys: string[]; fit_reasons: { t: string; src: string }[]; not_reasons: string[]; alt_ids: string[]; url: string; brand: string | null; partner: string | null; price_checked: string | null; rating: string | null; is_sample: boolean };
export async function allProducts() { return q<Product>('SELECT * FROM products ORDER BY partner, category, name'); }
export async function horsesOf(userId: number) { return q<Horse & { weight_kg: number | null; height_cm: number | null; sex: string | null; weight_estimated: boolean }>('SELECT * FROM horses WHERE user_id=$1 ORDER BY id', [userId]); }
export async function pickHorse(userId: number, wanted?: string | number | null) {
  const hs = await horsesOf(userId); if (!hs.length) return { horses: hs, horse: null };
  const w = Number(wanted); return { horses: hs, horse: hs.find(h => h.id === w) || hs[0] };
}
export async function needsOf(horseId: number) { return q<{ id: number; key: string; status: string; source: string }>('SELECT id,key,status,source FROM needs WHERE horse_id=$1 ORDER BY id', [horseId]); }
export async function allItems() { return q<Item & { body: string[]; sources: { title: string; url: string }[]; reviewed: boolean; cover: string; is_sample: boolean; kind: string; video_url: string | null; poster_url: string | null; ai_assisted: boolean }>('SELECT * FROM content_items WHERE published AND NOT archived ORDER BY id'); }
export async function itemById(id: string) { return one<Item & { body: string[]; sources: { title: string; url: string }[]; reviewed: boolean; cover: string; kind: string; video_url: string | null; poster_url: string | null; ai_assisted: boolean }>('SELECT * FROM content_items WHERE id=$1 AND published AND NOT archived', [id]); }
export async function productById(id: string) { return one<Product>('SELECT * FROM products WHERE id=$1', [id]); }
export async function productsByIds(ids: string[]) { return ids.length ? q<Product>('SELECT * FROM products WHERE id = ANY($1)', [ids]) : []; }
export const WORK: Record<string, [string, string]> = { rest: ['Ruhe oder sehr leicht', 'Spaziergänge, ein paar Mal pro Woche'], light: ['Leicht', '1 bis 3 Einheiten pro Woche'], medium: ['Mittel', '4 bis 5 Einheiten pro Woche'], intense: ['Intensiv', 'Täglich oder Turniersport'] };

export async function adminItems() { return q<any>("SELECT id,source,title,topic,kind,poster_url,published,archived,reviewed,ai_assisted,edited,upstream_changed,buffer_status,publish_at,need_keys,jsonb_array_length(sources) AS nsrc,ext_link FROM content_items WHERE source='buffer' ORDER BY publish_at DESC NULLS LAST, id"); }
