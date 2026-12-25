import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const files = await Promise.all(['data.js', 'food.js'].map((f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8')));
const shop = (mode) => {
  const box = { S: { mode, meals: [] }, V: {}, SH: {} };
  return vm.runInNewContext(files.join('\n') + `
;const M = () => MODES[S.mode], foodP = (f) => FOOD[f][0] * M().food;
({ all: Object.keys(FOOD), rank: foodRank(), soldAt, third, S })`, box);
};

test('every food in the game is in the app, with a place that sells it', () => {
  const s = shop('normal');
  assert.deepEqual([...s.rank].sort(), [...s.all].sort());
  assert.deepEqual([...s.soldAt('Pizza')].sort(), ['bar', 'cpizza', 'pizza']);
});

test('the best deal is first, and beer is last', () => {
  const s = shop('normal');
  assert.equal(s.rank[0], 'Farm shipment');
  assert.equal(s.rank.at(-1), 'Beer');
});

test('on nightmare, 50 days of food is no deal because most of it goes bad', () => {
  assert.equal(shop('nightmare').rank[0], 'Pizza');
});

test('it warns before the third of the same food in a row', () => {
  const s = shop('normal');
  s.S.meals = ['Apple', 'Pizza', 'Pizza'];
  assert.equal(s.third('Pizza'), true);
  assert.equal(s.third('Apple'), false);
});
