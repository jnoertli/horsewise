import Link from 'next/link';
export const coverClass = (c: string) => ({ spruce: '', violet: '', blue: 'ink', brown: 'ink', slate: 'ink', moss: 'gelb', amber: 'gelb', plum: 'himmel' } as Record<string, string>)[c] ?? '';
export const coverHorse = (c: string) => coverClass(c) === 'gelb' || coverClass(c) === 'himmel' ? '#1536B8' : '#FFD21F';
export function Icon({ d, size = 22, color = '#0A1440', sw = 2, fill = 'none' }: { d: string; size?: number; color?: string; sw?: number; fill?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d={d} /></svg>;
}
export const D = { spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', link: 'M10 14a4 4 0 005.7 0l2.6-2.6a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-2.6 2.6a4 4 0 005.7 5.7l1-1', bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2', check: 'M5 12.5l4.5 4.5L19 7.5', back: 'M15 5l-7 7 7 7', info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8v.5', alert: 'M12 3l10 17H2zM12 10v5M12 17.5v.5', chev: 'M6 9l6 6 6-6', bookmark: 'M6 3h12v18l-6-4.5L6 21z', chat: 'M4 5h16v11H9l-5 4z', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', send: 'M5 12h14M13 6l6 6-6 6', feed: 'M4 4h16v7H4zM4 13h16v7H4z', home: 'M3 11l9-7 9 7v9H3zM10 20v-6h4v6', lock: 'M5 11h14v10H5zM8 11V8a4 4 0 018 0v3', shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z' };
import { Logo } from './Logo';
export function BrandBar() { return <div className="brandbar"><Logo width={170} tone="on-blue" small /></div>; }
export function Pill({ kind, children, icon }: { kind: string; children: React.ReactNode; icon?: string }) { return <span className={`pill ${kind}`}>{icon && <Icon d={icon} size={14} color="currentColor" sw={2.2} />}{children}</span>; }
export function TabBar({ active, horse }: { active: string; horse?: number }) {
  const t: [string, string, string][] = [['feed', 'Feed', D.feed], ['ask', 'Fragen', D.chat], ['stable', 'Stall', D.home]];
  return <nav className="tabs" aria-label="Hauptmenü"><div>{t.map(([k, l, d]) => <Link key={k} href={`/${k}${horse ? `?h=${horse}` : ''}`} className={`tab${active === k ? ' on' : ''}`} aria-current={active === k ? 'page' : undefined}><Icon d={d} size={24} color={active === k ? '#1536B8' : '#3A4470'} />{l}</Link>)}</div></nav>;
}
export async function post(url: string, data: any) { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); let j: any = {}; try { j = await r.json(); } catch {} return { ok: r.ok, ...j }; }
