import { test } from 'node:test'; import assert from 'node:assert/strict';
import { parseCaption, metaFromTags, topicOf } from '../src/lib/caption.ts';
test('caption: title, body, sources, hashtags', () => {
  const p = parseCaption(`Macht Hafer wirklich heiss? 🐴\n\nTeils wahr. Es geht um die Stärke in der ganzen Ration, nicht um den Hafer allein.\n\nSchick das der Person, die bei euch füttert.\nLink in Bio\n\n📚 Quellen:\n• Bulmer et al. 2019, Scientific Reports https://www.nature.com/articles/s41598-019-1\n• Lashkari et al. 2024, J. Anim. Physiol. Anim. Nutr.\n\n#pferd #fütterung #hafer`);
  assert.equal(p.title, 'Macht Hafer wirklich heiss? 🐴');
  assert.equal(p.body.length, 2); assert.ok(!p.body.join(' ').includes('Link in Bio'));
  assert.equal(p.sources.length, 2); assert.equal(p.sources[0].url, 'https://www.nature.com/articles/s41598-019-1'); assert.equal(p.sources[1].url, ''); assert.ok(p.sources[1].title.startsWith('Lashkari'));
  assert.deepEqual(p.hashtags, ['pferd', 'fütterung', 'hafer']);
});
test('caption: inline "Quellen:" line with several links and no title line', () => {
  const p = parseCaption('Dieser lange erste Absatz ist mehr als hundertzwanzig Zeichen lang. Der Titel ist dann der erste Satz und nicht der ganze Absatz, auch wenn danach noch viel Text folgt.\n\nQuellen: Autor 2020 https://a.ch/x; Autor 2021 https://b.ch/y');
  assert.equal(p.title, 'Dieser lange erste Absatz ist mehr als hundertzwanzig Zeichen lang.'); assert.equal(p.sources.length, 2); assert.equal(p.sources[1].url, 'https://b.ch/y');
});
test('caption: no sources, empty input', () => { assert.deepEqual(parseCaption('Nur ein Satz.').sources, []); assert.equal(parseCaption('').title, ''); });
test('tags drive metadata, vet review is never taken from a tag', () => {
  const m = metaFromTags(['bedarf:Energie', 'Saison:Frühling', 'arbeit:intensiv', 'futter:Müesli', 'haltung:box', 'senior', 'reihe:Mythos-Check', 'thema:Hafer', 'tierarzt:geprueft', 'bedarf:unbekannt']);
  assert.deepEqual(m.need_keys, ['energy']); assert.deepEqual(m.seasons, ['spring']); assert.deepEqual(m.work_levels, ['intense']); assert.deepEqual(m.tags, ['muesli', 'senior']); assert.deepEqual(m.housing, ['box']);
  assert.equal(topicOf(m), 'MYTHOS-CHECK · HAFER'); assert.equal(topicOf(metaFromTags([])), 'BEITRAG');
});
