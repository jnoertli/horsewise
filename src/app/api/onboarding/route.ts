import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { bad, body, needUser } from '@/lib/api';
import { redFlag } from '@/lib/safety';
import { logIncident } from '@/lib/ask';
const WORK = ['rest', 'light', 'medium', 'intense']; const NEEDS = ['winter_condition', 'coat', 'hydration', 'picky', 'cost', 'weight_mgmt', 'forage', 'energy'];
const clean = (s: any, n = 60) => String(s ?? '').trim().slice(0, n);
const num = (v: any, lo: number, hi: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
export async function POST(req: Request) {
  const u = await needUser(); if (!u) return bad('Bitte melde dich an.', 401);
  const b = await body(req);
  const free = [b.freeText, b.horseName, b.breed].map(x => clean(x, 400)).join(' ');
  const flag = redFlag(free); if (flag) { await logIncident(u.id, null, 'onboarding', flag); return NextResponse.json({ redFlag: flag }); }
  const name = clean(b.horseName, 40); if (!name) return bad('Bitte gib deinem Pferd einen Namen.');
  if (!WORK.includes(b.work)) return bad('Bitte wähle die Arbeitsbelastung.');
  const height = num(b.height, 80, 200); const age = num(b.age, 0, 45);
  const weight = num(b.weight, 100, 1000) ?? (height ? Math.round(height * 3.4) : null);
  await q('UPDATE users SET name=$2, level=$3, consent_personalisation=$4, consent_health=false, consent_marketing=$5, onboarded=true WHERE id=$1', [u.id, clean(b.userName, 40) || null, clean(b.level, 30) || null, b.consentPersonalisation === true, b.consentMarketing === true]);
  const feeds = (Array.isArray(b.feeds) ? b.feeds : []).map((x: any) => clean(x, 20)).filter(Boolean).slice(0, 6);
  const h = await one<{ id: number }>('INSERT INTO horses(user_id,name,age,sex,breed,height_cm,weight_kg,weight_estimated,work_level,housing,feeds) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id',
    [u.id, name, age, ['mare', 'gelding', 'stallion'].includes(b.sex) ? b.sex : null, clean(b.breed, 40) || null, height, weight, !num(b.weight, 100, 1000), b.work, ['box', 'paddock', 'mixed'].includes(b.housing) ? b.housing : null, feeds]);
  for (const k of (Array.isArray(b.needs) ? b.needs : []).filter((k: string) => NEEDS.includes(k))) await q('INSERT INTO needs(horse_id,key) VALUES($1,$2) ON CONFLICT DO NOTHING', [h!.id, k]);
  return NextResponse.json({ ok: true, horseId: h!.id });
}
