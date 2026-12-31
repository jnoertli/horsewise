import { q } from './db';
import { allItems, productsByIds } from './data';
import { redFlag } from './safety';
import type { Horse } from './rank';
const STOP = new Set('der die das den dem des ein eine einen einem und oder fur für von zu im in am an auf ist sind mein meine meinem meinen mir mich ich was wie wann warum wo soll sollte kann muss braucht brauche mit bei als dass dies diese dein deine nicht kein keine auch noch nur sehr mal gibt hat haben wird wurde the a an and or for of to is are my what how do does should can it with at as be this that your about when why not no'.split(' '));
import { fold } from './safety';
const words = (s: string) => fold(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
const stem = (w: string) => w.slice(0, Math.min(w.length, 5));
export type Answer = { text: string; sources: { title: string; url: string }[]; productId: string | null; redFlag?: string };
// Retrieval over stored, source-backed items. The model (if configured) may only rephrase what was retrieved.
export async function answer(horse: Horse, question: string, paused: boolean): Promise<Answer> {
  const flag = redFlag(question); if (flag) return { text: '', sources: [], productId: null, redFlag: flag };
  const qw = [...new Set(words(question))].map(stem); const items = await allItems();
  const scored = items.map(it => { const head = fold([it.title, it.topic].join(' ')); const bag = fold([it.tags.join(' '), it.need_keys.join(' '), it.body.join(' ')].join(' ')); let s = 0; qw.forEach(w => { if (head.includes(w)) s += 2; else if (bag.includes(w)) s++; }); return { it, s: s + Number(it.quality) / 10 }; }).filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
  const best = scored[0]?.it;
  if (!best) return { text: `Dazu habe ich noch keine belegte Antwort, und ich sage das lieber, als zu raten. Frag mich zu Winterfütterung, Wasseraufnahme, Fellglanz, Heu oder Futterkosten. Bei allem zur Gesundheit von ${horse.name} frag deine Tierärztin oder deinen Tierarzt.`, sources: [], productId: null };
  let text = best.body.slice(0, 3).join(' ');
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-6', max_tokens: 400,
          system: 'Du bist ein Pferde-Assistent und eine KI, keine Tierärztin. Antworte NUR aus dem Text QUELLE. Schreibe auf Deutsch in der Du-Form mit Schweizer Rechtschreibung (ss statt ß), kurze Sätze, höchstens 90 Wörter. Stelle nie eine Diagnose, nenne nie Dosierungen und empfiehl nie Medikamente. Bei Krankheit oder Verletzung sage, dass man die Tierärztin oder den Tierarzt anrufen soll.',
          messages: [{ role: 'user', content: `Pferd: ${horse.name}, Arbeit: ${horse.work_level}.\nFrage: ${question}\nQUELLE: ${best.body.join(' ')}` }] }) });
      if (r.ok) { const j: any = await r.json(); const t = j?.content?.[0]?.text; if (t && !redFlag(t)) text = t; }
    } catch { /* fall back to stored text */ }
  }
  const prod = paused ? null : (await productsByIds(best.product_ids))[0]?.id ?? null;
  return { text, sources: best.sources, productId: prod };
}
export async function logIncident(userId: number, horseId: number | null, surface: string, matched: string) { await q('INSERT INTO incidents(user_id,horse_id,surface,matched) VALUES($1,$2,$3,$4)', [userId, horseId, surface, matched]); }
export async function recentVetAlert(horseId: number) { const r = await q("SELECT 1 FROM incidents WHERE horse_id=$1 AND created_at > now() - interval '24 hours' LIMIT 1", [horseId]); return r.length > 0; }
