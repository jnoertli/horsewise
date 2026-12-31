import { test } from 'node:test'; import assert from 'node:assert/strict';
import { redFlag } from '../src/lib/safety.ts'; import { rank } from '../src/lib/rank.ts';
test('red flags', () => {
  for (const t of ['Meine Stute wälzt sich und schwitzt stark', 'Ich glaube, er hat eine Kolik', 'Das Pferd kann nicht mehr aufstehen', 'Sie hat seit gestern nichts gefressen', 'Er blutet stark am Bein', 'Verdacht auf Hufrehe', 'Es atmet schwer und schnell', 'she is rolling and sweating', 'my horse has colic', 'he cannot stand up', 'she stopped eating since yesterday', 'bleeding heavily from a deep cut']) assert.ok(redFlag(t), t);
  for (const t of ['Was soll ich im Winter füttern?', 'Wie lese ich ein Futteretikett?', 'Tipps für glänzendes Fell', 'Ist Heu im Winter genug?', 'what should I feed in winter', 'how do I read a feed label', 'coat shine tips']) assert.equal(redFlag(t), null, t);
});
const horse = { id: 1, name: 'Luna', work_level: 'medium', housing: 'box', feeds: ['hay', 'pellets'], breed: null, age: 9 };
const mk = (id: string, o: any = {}) => ({ id, topic: 'X · Y', title: id, need_keys: [], seasons: [], work_levels: [], housing: [], tags: [], quality: .9, prior: .5, product_ids: [], ...o });
test('ranking prefers matching need and respects exclusions and age gate', () => {
  const items = [mk('a', { need_keys: ['winter_condition'], seasons: ['winter'], topic: 'A · 1' }), mk('b', { need_keys: ['coat'], topic: 'B · 1' }), mk('c', { tags: ['senior'], need_keys: ['winter_condition'], topic: 'C · 1' })];
  const r = rank(horse, ['winter_condition'], items, new Set(), 'winter');
  assert.equal(r[0].item.id, 'a'); assert.ok(!r.find(x => x.item.id === 'c'));
  assert.ok(!rank(horse, ['winter_condition'], items, new Set(['a']), 'winter').find(x => x.item.id === 'a'));
});
test('ranking never reads sponsorship', () => { const s = mk('s', { need_keys: ['winter_condition'], sponsored: true, commission: 99 }); const t = mk('t', { need_keys: ['winter_condition'] }); const r = rank(horse, ['winter_condition'], [s, t], new Set(), 'winter'); assert.equal(r.find(x => x.item.id === 's')!.score, r.find(x => x.item.id === 't')!.score); });
