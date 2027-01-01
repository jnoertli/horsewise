// Zerlegt eine Buffer-/Instagram-Caption in Titel, Text, Quellen und Hashtags, und liest die Buffer-Tags (Konvention unten).
// Reine Funktionen ohne Datenbank, damit sie getestet werden können.
export type Source = { title: string; url: string };
export type Parsed = { title: string; body: string[]; sources: Source[]; hashtags: string[] };

const URL_RE = /https?:\/\/[^\s<>()]+[^\s<>().,;:!?]/g;
const SRC_HEAD = /^[^\p{L}\p{N}]*(quellen?|sources?|studien|literatur|belege)\s*:?\s*(.*)$/iu;
const BULLET = /^\s*(?:[-–—•·*▪►→]|\d+[.)])\s+/u;
const stripSymbols = (s: string) => s.replace(/^[^\p{L}\p{N}"„«(]+/u, '').trim();

export function parseCaption(raw: string): Parsed {
  const lines = String(raw || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, ''));
  // 1) Hashtag-Zeilen am Ende abtrennen
  const hashtags: string[] = [];
  while (lines.length && (lines[lines.length - 1].trim() === '' || /^(\s*#[\p{L}\p{N}_]+\s*)+$/u.test(lines[lines.length - 1]))) { const l = lines.pop() as string; hashtags.unshift(...(l.match(/#[\p{L}\p{N}_]+/gu) || []).map(h => h.slice(1))); }
  // 2) Quellenblock suchen (ab der ersten Zeile "Quellen:" bis zum Ende)
  let srcAt = lines.findIndex(l => SRC_HEAD.test(l.trim()) && l.trim().length < 200);
  const sources: Source[] = [];
  if (srcAt >= 0) {
    const first = (lines[srcAt].trim().match(SRC_HEAD) as RegExpMatchArray)[2];
    const chunk = [first, ...lines.slice(srcAt + 1)].filter(l => l.trim() !== '');
    for (const l of chunk) for (const part of l.split(/;\s+/)) {
      const t = part.replace(BULLET, '').trim(); if (!t) continue;
      const urls = t.match(URL_RE) || []; const title = t.replace(URL_RE, '').replace(/[\s,:;–-]+$/u, '').replace(/^[\s,:;–-]+/u, '').trim();
      if (urls.length) urls.forEach(u => sources.push({ title: title || u, url: u })); else if (title) sources.push({ title, url: '' });
    }
    lines.splice(srcAt);
  }
  // 3) Füllzeilen entfernen, Rest in Absätze
  const text = lines.filter(l => !/link in (der )?bio|speicher(e)? dir das|folge uns|follow us/i.test(l));
  const paras: string[] = []; let cur: string[] = [];
  for (const l of text) { if (l.trim() === '') { if (cur.length) paras.push(cur.join(' ')); cur = []; } else cur.push(l.trim()); } if (cur.length) paras.push(cur.join(' '));
  let title = ''; const body = paras.slice();
  if (body.length) { const f = body[0]; if (f.length <= 120) { title = stripSymbols(body.shift() as string); } else { const m = f.match(/^(.{20,100}?[.!?])\s/u); title = stripSymbols(m ? m[1] : f.slice(0, 90).replace(/\s+\S*$/, '') + '…'); } }
  return { title, body, sources, hashtags };
}

// Buffer-Tags als Steuerung. Beispiele: bedarf:energie, saison:winter, arbeit:intensiv, futter:muesli, haltung:box, senior, reihe:Mythos-Check, thema:Hafer
const NEED: Record<string, string> = { winter_condition: 'winter_condition', kondition: 'winter_condition', coat: 'coat', fell: 'coat', fellglanz: 'coat', hydration: 'hydration', wasser: 'hydration', picky: 'picky', heikel: 'picky', cost: 'cost', kosten: 'cost', weight_mgmt: 'weight_mgmt', gewicht: 'weight_mgmt', forage: 'forage', raufutter: 'forage', energy: 'energy', energie: 'energy' };
const SEASON: Record<string, string> = { winter: 'winter', fruehling: 'spring', frühling: 'spring', spring: 'spring', sommer: 'summer', summer: 'summer', herbst: 'autumn', autumn: 'autumn' };
const WORK: Record<string, string> = { ruhe: 'rest', rest: 'rest', leicht: 'light', light: 'light', mittel: 'medium', medium: 'medium', intensiv: 'intense', intense: 'intense' };
const FEED: Record<string, string> = { heu: 'hay', hay: 'hay', gras: 'grass', grass: 'grass', pellets: 'pellets', muesli: 'muesli', müesli: 'muesli', mash: 'mash' };
const HOUSING: Record<string, string> = { box: 'box', paddock: 'paddock', gemischt: 'mixed', mixed: 'mixed' };
export type Meta = { need_keys: string[]; seasons: string[]; work_levels: string[]; tags: string[]; housing: string[]; reihe: string | null; thema: string | null };
export function metaFromTags(names: string[]): Meta {
  const m: Meta = { need_keys: [], seasons: [], work_levels: [], tags: [], housing: [], reihe: null, thema: null };
  const add = (a: string[], v?: string) => { if (v && !a.includes(v)) a.push(v); };
  for (const n of names) {
    const s = n.trim(); const i = s.indexOf(':'); const k = (i < 0 ? s : s.slice(0, i)).trim().toLowerCase(); const v = (i < 0 ? '' : s.slice(i + 1)).trim(); const lv = v.toLowerCase();
    if (k === 'senior') add(m.tags, 'senior');
    else if (k === 'bedarf') add(m.need_keys, NEED[lv]); else if (k === 'saison') add(m.seasons, SEASON[lv]); else if (k === 'arbeit') add(m.work_levels, WORK[lv]);
    else if (k === 'futter') add(m.tags, FEED[lv]); else if (k === 'haltung') add(m.housing, HOUSING[lv]);
    else if (k === 'reihe' && v) m.reihe = v; else if (k === 'thema' && v) m.thema = v;
  }
  return m;
}
export const topicOf = (m: Meta) => [m.reihe, m.thema].filter(Boolean).map(s => (s as string).toUpperCase()).join(' · ') || 'BEITRAG';
