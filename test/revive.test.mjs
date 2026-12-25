import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// The lines about dying and coming back, on their own
const src = await readFile(new URL('../public/people.js', import.meta.url), 'utf8');
const part = src.slice(src.indexOf('const die = '), src.indexOf('const heirs = '));
const life = (players = 1, S = {}) => {
  const box = { S: { hp: 12, bank: 500, job: 'Chef', ...S }, U: {}, D: {}, A: {}, NET: { many: () => players > 1 }, sheet() {} };
  return { S: box.S, A: box.A, ...vm.runInNewContext(part + ';({ die, canWake })', box) };
};

test('playing alone, you can come back once and keep everything', () => {
  const l = life();
  assert.equal(l.canWake(), false);
  l.die('A masked robber beat you.');
  assert.equal(l.canWake(), true);
  l.A.wake();
  assert.deepEqual([l.S.dead, l.S.hp, l.S.bank, l.S.job], [0, 50, 500, 'Chef']);
  l.die('You went four days without food.');
  assert.equal(l.canWake(), false);
  l.A.wake();
  assert.equal(l.S.dead, 'You went four days without food.');
});

test('nobody comes back in a party', () => {
  const l = life(2);
  l.die('A mugger beat you.');
  l.A.wake();
  assert.equal(l.S.dead, 'A mugger beat you.');
});

test('coming back after a bad apocalypse night counts as getting through it', () => {
  const l = life(1, { apoc: { hitd: 1, slept: 0 } });
  l.die('You didn’t make it through the night.');
  l.A.wake();
  assert.equal(l.S.apoc.slept, 1);
});
