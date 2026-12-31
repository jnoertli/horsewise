export type Horse = { id: number; name: string; work_level: string; housing: string | null; feeds: string[]; breed: string | null; age: number | null };
export type Item = { id: string; topic: string; title: string; need_keys: string[]; seasons: string[]; work_levels: string[]; housing: string[]; tags: string[]; quality: number; prior: number; product_ids: string[] };
export type Scored = { item: Item; score: number; components: Record<string, number>; reasons: { t: string; sub: string }[] };
export const NEED_LABEL: Record<string, string> = { winter_condition: 'Kondition im Winter', coat: 'Fellglanz', hydration: 'Wasseraufnahme', picky: 'Heikler Fresser', cost: 'Futterkosten', weight_mgmt: 'Gewicht im Griff', forage: 'Raufutter-Wahl', energy: 'Energie am Turniertag' };
export const WORK_LABEL: Record<string, string> = { rest: 'leichter Arbeit', light: 'leichter Arbeit', medium: 'mittlerer Arbeit', intense: 'intensiver Arbeit' };
const SEASON_DE: Record<string, string> = { winter: 'Winter', spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst' };
const HOUSING_DE: Record<string, string> = { box: 'einer Box', paddock: 'einem Paddock', mixed: 'gemischter Haltung' };
const FEED_DE: Record<string, string> = { hay: 'Heu', grass: 'Gras', pellets: 'Pellets', muesli: 'Müesli', mash: 'Mash' };
export function seasonOf(d = new Date()): 'winter' | 'spring' | 'summer' | 'autumn' { const m = d.getMonth() + 1; return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }
const jac = (a: string[], b: string[]) => { const A = new Set(a), B = new Set(b); const u = new Set([...A, ...B]).size; if (!u) return 0; let i = 0; A.forEach(x => { if (B.has(x)) i++; }); return i / u; };
// R = 0.40 need + 0.25 attribute fit + 0.10 semantic(tag overlap) + 0.10 outcome prior + 0.15 context. Score = R x Q. Sponsorship is not an input.
export function rank(horse: Horse, openNeeds: string[], items: Item[], excluded: Set<string>, season = seasonOf(), cap = 10): Scored[] {
  const horseTags = [...horse.feeds, ...(horse.age && horse.age >= 15 ? ['senior'] : [])];
  const scored: Scored[] = [];
  for (const it of items) {
    if (excluded.has(it.id)) continue;
    if (it.tags.includes('senior') && !(horse.age && horse.age >= 15)) continue; // age-gated content
    const hit = it.need_keys.filter(k => openNeeds.includes(k));
    const need = openNeeds.length ? Math.min(1, hit.length ? 0.7 + 0.3 * (hit.length / Math.max(1, it.need_keys.length) > 0.5 ? 1 : 0.5) : 0) : 0.25;
    const parts = [it.work_levels.length ? (it.work_levels.includes(horse.work_level) ? 1 : 0.2) : 0.6, it.housing.length ? (horse.housing && it.housing.includes(horse.housing) ? 1 : 0.2) : 0.6, it.seasons.length ? (it.seasons.includes(season) ? 1 : 0.1) : 0.6];
    const attr = parts.reduce((a, b) => a + b, 0) / parts.length;
    const sem = jac(it.tags, horseTags);
    const ctx = it.seasons.length ? (it.seasons.includes(season) ? 1 : 0.1) : 0.5;
    const R = 0.40 * need + 0.25 * attr + 0.10 * sem + 0.10 * it.prior + 0.15 * ctx;
    if (R < 0.30) continue;
    const reasons: { t: string; sub: string }[] = [];
    if (hit.length) reasons.push({ t: `Du hast uns gesagt, was dir bei ${horse.name} wichtig ist: ${hit.map(k => NEED_LABEL[k] || k).join(', ')}.`, sub: 'Aus deinem Profil' });
    if (it.seasons.includes(season)) reasons.push({ t: `Es ist ${SEASON_DE[season]}.`, sub: 'Die Jahreszeit spielt bei diesem Thema eine Rolle' });
    if (it.work_levels.includes(horse.work_level)) reasons.push({ t: `${horse.name} ist in ${WORK_LABEL[horse.work_level] || 'Arbeit'}.`, sub: 'Der Rat hängt von der Arbeit ab' });
    if (it.housing.length && horse.housing && it.housing.includes(horse.housing)) reasons.push({ t: `${horse.name} lebt in ${HOUSING_DE[horse.housing] || 'deiner Haltung'}.`, sub: 'Die Haltung verändert, was nützt' });
    if (it.tags.some(t => horseTags.includes(t))) reasons.push({ t: `${horse.name} frisst ${it.tags.filter(t => horseTags.includes(t)).map(t => FEED_DE[t] || t).join(', ')}.`, sub: 'Beiträge zu diesem Futter passen besser' });
    if (!it.product_ids.length) reasons.push({ t: 'Kein Produkt nötig.', sub: 'Wir zeigen nur dann ein Produkt, wenn eines klar hilft' });
    scored.push({ item: it, score: R * it.quality, components: { need, attr, sem, prior: it.prior, ctx, R, Q: it.quality }, reasons });
  }
  // greedy diversity: repeating a topic family costs 25%
  const out: Scored[] = []; const seen: Record<string, number> = {};
  const pool = scored.slice();
  while (pool.length && out.length < cap) {
    let best = -1, bs = -1;
    pool.forEach((s, i) => { const fam = s.item.topic.split(' · ')[0]; const adj = s.score * (1 - 0.25 * (seen[fam] || 0)); if (adj > bs) { bs = adj; best = i; } });
    const [pick] = pool.splice(best, 1); const fam = pick.item.topic.split(' · ')[0]; seen[fam] = (seen[fam] || 0) + 1; out.push(pick);
  }
  return out;
}
