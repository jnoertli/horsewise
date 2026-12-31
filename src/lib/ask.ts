import { q } from './db';
import { allItems, productsByIds } from './data';
import { redFlag } from './safety';
import type { Horse } from './rank';
const STOP = new Set('the a an and or for of to in on is are my me i what how do does should can it with at as be this that your about when why not no'.split(' '));
const words = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
export type Answer = { text: string; sources: { title: string; url: string }[]; productId: string | null; redFlag?: string };
// Retrieval over stored, source-backed items. The model (if configured) may only rephrase what was retrieved.
export async function answer(horse: Horse, question: string, paused: boolean): Promise<Answer> {
  const flag = redFlag(question); if (flag) return { text: '', sources: [], productId: null, redFlag: flag };
  const qw = new Set(words(question)); const items = await allItems();
  const scored = items.map(it => { const bag = words([it.title, it.topic, it.tags.join(' '), it.need_keys.join(' '), it.body.join(' ')].join(' ')); let s = 0; bag.forEach(w => { if (qw.has(w)) s++; }); return { it, s }; }).filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
  const best = scored[0]?.it;
  if (!best) return { text: `I do not have a source-backed answer for that yet, and I would rather say so than guess. Try asking about winter feeding, hydration, coat, hay or feed costs. For anything about ${horse.name}'s health, ask your vet.`, sources: [], productId: null };
  let text = best.body.slice(0, 3).join(' ');
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-6', max_tokens: 400,
          system: 'You are a horse-care assistant. You are an AI, not a vet. Answer ONLY from the SOURCE text. Never diagnose, never give doses, never recommend medication. If the question is about illness or injury, say to call a vet. Keep it under 90 words, plain language.',
          messages: [{ role: 'user', content: `Horse: ${horse.name}, work: ${horse.work_level}.\nQuestion: ${question}\nSOURCE: ${best.body.join(' ')}` }] }) });
      if (r.ok) { const j: any = await r.json(); const t = j?.content?.[0]?.text; if (t && !redFlag(t)) text = t; }
    } catch { /* fall back to stored text */ }
  }
  const prod = paused ? null : (await productsByIds(best.product_ids))[0]?.id ?? null;
  return { text, sources: best.sources, productId: prod };
}
export async function logIncident(userId: number, horseId: number | null, surface: string, matched: string) { await q('INSERT INTO incidents(user_id,horse_id,surface,matched) VALUES($1,$2,$3,$4)', [userId, horseId, surface, matched]); }
export async function recentVetAlert(horseId: number) { const r = await q("SELECT 1 FROM incidents WHERE horse_id=$1 AND created_at > now() - interval '24 hours' LIMIT 1", [horseId]); return r.length > 0; }
