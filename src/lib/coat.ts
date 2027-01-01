// Fellprofil für das 3D-Pferd. Reine Funktionen ohne Browser-APIs, damit sie getestet werden können.
// Abzeichen. Beine: 0 keine, 1 Fessel, 2 Socke, 3 halbhoch, 4 Strumpf (bis zum Gelenk).
export type LegMark = 0 | 1 | 2 | 3 | 4;
export type Legs = [LegMark, LegMark, LegMark, LegMark]; // vorne links, vorne rechts, hinten links, hinten rechts (aus Sicht des Pferdes)
export const LEG_NAMES = ['Keine', 'Fessel', 'Socke', 'Halbhoch', 'Strumpf'];
export const LEG_POS = ['Vorne links', 'Vorne rechts', 'Hinten links', 'Hinten rechts'];
// Gesicht: Stern, Streifen (0 keiner, 1 schmal, 2 mittel, 3 breit), Schnippe (Nase), Laterne (ganzes Gesicht weiss)
export type Stripe = 0 | 1 | 2 | 3;
export type Face = { star: boolean; stripe: Stripe; broken: boolean; snip: boolean; bald: boolean };
export const STRIPE_NAMES = ['Kein Streifen', 'Schmal', 'Mittel', 'Breit'];
export type CoatSpec = { body: number; points: number; face: Face; legs: Legs; jagged: boolean };
export const NO_FACE: Face = { star: false, stripe: 0, broken: false, snip: false, bald: false };
export const NO_LEGS: Legs = [0, 0, 0, 0];
export type Preset = 'braun' | 'fuchs' | 'schimmel';
export const PRESETS: Record<Preset, CoatSpec> = {
  braun: { body: 0x7a4a2c, points: 0x1c130e, face: NO_FACE, legs: NO_LEGS, jagged: false },
  fuchs: { body: 0xa4582a, points: 0x6e3718, face: NO_FACE, legs: NO_LEGS, jagged: false },
  schimmel: { body: 0xd2d2cf, points: 0x9b9b99, face: NO_FACE, legs: NO_LEGS, jagged: false },
};
export const PRESET_NAME: Record<Preset, string> = { braun: 'Brauner', fuchs: 'Fuchs', schimmel: 'Schimmel' };
export const hasFace = (f: Face) => f.star || f.stripe > 0 || f.snip || f.bald;

type RGB = [number, number, number];
export const toHex = ([r, g, b]: RGB) => (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
export const hexCss = (h: number) => '#' + h.toString(16).padStart(6, '0');
export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  return [h, s, l];
}
export function hslToRgb([h, s, l]: [number, number, number]): RGB {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const f = (p: number, q: number, t: number) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
}
/** Median der RGB-Kanäle eines Bildausschnitts (RGBA-Daten). Robust gegen Glanzlichter, Schatten und einzelne Haare. */
export function medianColor(data: Uint8ClampedArray | number[]): RGB {
  const ch: number[][] = [[], [], []]; for (let i = 0; i + 3 < data.length; i += 4) { if (data[i + 3] < 128) continue; ch[0].push(data[i]); ch[1].push(data[i + 1]); ch[2].push(data[i + 2]); }
  if (!ch[0].length) return [128, 128, 128]; return ch.map(a => { a.sort((x, y) => x - y); return a[a.length >> 1]; }) as RGB;
}
/** Foto-Farbe → Modellfarbe: Fotos sind oft überbelichtet oder flau. Wir begrenzen Helligkeit und Sättigung, damit das Modell nicht grell oder grau wirkt. */
export function coatFromPick(rgb: RGB, kind: 'body' | 'mane'): number {
  const [h, s, l] = rgbToHsl(rgb); const lo = kind === 'mane' ? 0.05 : 0.1;
  return toHex(hslToRgb([h, Math.min(s, 0.75), Math.min(Math.max(l, lo), 0.88)]));
}
export const buildCoat = (base: CoatSpec, body: number, mane: number): CoatSpec => ({ ...base, body, points: mane });

const KEY = (horseId: number) => `eq_coat_${horseId}`;
export function parseCoat(raw: string | null): CoatSpec | null {
  try {
    if (!raw) return null; const j = JSON.parse(raw); const ok = (n: any) => Number.isInteger(n) && n >= 0 && n <= 0xffffff; const lvl = (n: any): LegMark => (Number.isInteger(n) && n >= 0 && n <= 4 ? n : 0) as LegMark;
    if (!ok(j.body) || !ok(j.points)) return null;
    if (Array.isArray(j.legs) && j.legs.length === 4 && j.face && typeof j.face === 'object') { // aktuelles Format
      const f = j.face; const st = Number.isInteger(f.stripe) && f.stripe >= 0 && f.stripe <= 3 ? f.stripe : 0;
      return { body: j.body, points: j.points, face: { star: !!f.star, stripe: st as Stripe, broken: !!f.broken, snip: !!f.snip, bald: !!f.bald }, legs: j.legs.map(lvl) as Legs, jagged: !!j.jagged };
    }
    if (Array.isArray(j.socks) && j.socks.length === 4) return { body: j.body, points: j.points, face: { ...NO_FACE, stripe: j.blaze ? 2 : 0 }, legs: j.socks.map((x: any) => (x ? 2 : 0)) as Legs, jagged: false }; // altes Format (erste Version)
    return null;
  } catch { return null; }
}
export const loadCoat = (id: number) => { try { return parseCoat(localStorage.getItem(KEY(id))); } catch { return null; } };
export const saveCoat = (id: number, c: CoatSpec | null) => { try { c ? localStorage.setItem(KEY(id), JSON.stringify(c)) : localStorage.removeItem(KEY(id)); } catch { /* Speicher gesperrt: dann eben nur für diese Sitzung */ } };
