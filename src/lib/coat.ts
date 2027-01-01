// Fellprofil für das 3D-Pferd. Reine Funktionen ohne Browser-APIs, damit sie getestet werden können.
export type Socks = [boolean, boolean, boolean, boolean]; // vorne links, vorne rechts, hinten links, hinten rechts (aus Sicht des Pferdes)
export type CoatSpec = { body: number; points: number; blaze: boolean; socks: Socks };
export type Preset = 'braun' | 'fuchs' | 'schimmel';
export const PRESETS: Record<Preset, CoatSpec> = {
  braun: { body: 0x7a4a2c, points: 0x1c130e, blaze: false, socks: [false, false, false, false] },
  fuchs: { body: 0xa4582a, points: 0x6e3718, blaze: false, socks: [false, false, false, false] },
  schimmel: { body: 0xd2d2cf, points: 0x9b9b99, blaze: false, socks: [false, false, false, false] },
};
export const PRESET_NAME: Record<Preset, string> = { braun: 'Brauner', fuchs: 'Fuchs', schimmel: 'Schimmel' };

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
/** Fesseln und Unterbeine: Bei Braunen und Rappen sind sie dunkel (wie die Mähne), sonst wie die Mähne getönt. */
export function buildCoat(body: number, mane: number, blaze: boolean, socks: Socks): CoatSpec { return { body, points: mane, blaze, socks }; }

const KEY = (horseId: number) => `eq_coat_${horseId}`;
export function parseCoat(raw: string | null): CoatSpec | null {
  try {
    if (!raw) return null; const j = JSON.parse(raw); const ok = (n: any) => Number.isInteger(n) && n >= 0 && n <= 0xffffff;
    if (!ok(j.body) || !ok(j.points) || !Array.isArray(j.socks) || j.socks.length !== 4) return null;
    return { body: j.body, points: j.points, blaze: !!j.blaze, socks: j.socks.map(Boolean) as Socks };
  } catch { return null; }
}
export const loadCoat = (id: number) => { try { return parseCoat(localStorage.getItem(KEY(id))); } catch { return null; } };
export const saveCoat = (id: number, c: CoatSpec | null) => { try { c ? localStorage.setItem(KEY(id), JSON.stringify(c)) : localStorage.removeItem(KEY(id)); } catch { /* Speicher gesperrt: dann eben nur für diese Sitzung */ } };
