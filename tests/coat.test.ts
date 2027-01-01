import { test } from 'node:test'; import assert from 'node:assert/strict';
import { medianColor, coatFromPick, parseCoat, rgbToHsl, hslToRgb, toHex } from '../src/lib/coat.ts';
test('median ignores outliers and transparent pixels', () => {
  const px = (r: number, g: number, b: number, a = 255) => [r, g, b, a];
  const d = [...px(120, 70, 40), ...px(122, 72, 41), ...px(118, 69, 39), ...px(255, 255, 255), ...px(0, 0, 0, 0), ...px(121, 71, 40)];
  assert.deepEqual(medianColor(d), [121, 71, 40]); assert.deepEqual(medianColor([]), [128, 128, 128]);
});
test('photo colours are clamped to plausible coat colours', () => {
  assert.notEqual(coatFromPick([255, 255, 255], 'body'), 0xffffff); assert.notEqual(coatFromPick([0, 0, 0], 'body'), 0x000000);
  const hi = coatFromPick([250, 120, 20], 'body'); assert.ok(hi > 0 && hi <= 0xffffff);
  const [h1] = rgbToHsl([160, 90, 40]); const [h2] = rgbToHsl(hslToRgb([h1, 0.5, 0.4])); assert.ok(Math.abs(h1 - h2) < 0.01); assert.equal(toHex([1, 2, 3]), 0x010203);
});
test('stored coat is validated and old format is migrated', () => {
  assert.equal(parseCoat(null), null); assert.equal(parseCoat('nonsense'), null); assert.equal(parseCoat('{"body":-1,"points":0,"socks":[1,0,0,0]}'), null); assert.equal(parseCoat('{"body":1,"points":2,"socks":[1]}'), null);
  assert.deepEqual(parseCoat('{"body":8000044,"points":2,"blaze":true,"socks":[1,0,0,1]}'), { body: 8000044, points: 2, face: { star: false, stripe: 2, broken: false, snip: false, bald: false }, legs: [2, 0, 0, 2], jagged: false });
  const n = parseCoat('{"body":1,"points":2,"jagged":true,"face":{"star":1,"stripe":9,"snip":true},"legs":[4,9,-1,"x"]}'); assert.ok(n); assert.equal(n!.face.stripe, 0); assert.equal(n!.face.star, true); assert.deepEqual(n!.legs, [4, 0, 0, 0]); assert.equal(n!.jagged, true);
});
