import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Load the phone's scripts up to the food rules, and live through some nights with nothing else happening
const files = await Promise.all(['data.js', 'trade.js', 'debt.js'].map((f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8')));
const life = (mode, food, prep = 0) => {
  const box = { document: {}, S: { mode, food, day: 1, hung: 0, bank: 0 }, NET: {}, A: {}, SH: {}, perk: () => prep, died: '' };
  box.die = (why) => { box.died = why; };
  box.sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  box.pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const run = vm.runInNewContext(files.join('\n') + `
;const M = () => MODES[S.mode];
({ night() { const o = []; foodLots(); S.day++; foodLots(); S.food--; const ate = S.food >= 0; if (!ate) S.food = 0; hungerMorning(o, ate); spoilMorning(o); return o.map((x) => x[0]).join(' '); }, badTonight })`, box);
  return { S: box.S, box, ...run };
};

test('on nightmare, food keeps for 2 days after the day you got it', () => {
  const l = life('nightmare', 6);
  assert.equal(l.night(), '');
  assert.equal(l.night(), '');
  assert.equal(l.S.food, 4);
  assert.equal(l.badTonight(), 3);
  assert.equal(l.night(), '3 days of food went bad.');
  assert.equal(l.S.food, 0);
});

test('the oldest food is eaten first and newer food stays good', () => {
  const l = life('nightmare', 4);
  l.night(); l.night();
  l.S.food += 3;
  assert.equal(l.night(), '1 day of food went bad.');
  assert.equal(l.S.food, 3);
});

test('food never goes bad on the other modes', () => {
  for (const m of ['easy', 'normal', 'hard']) {
    const l = life(m, 20);
    for (let i = 0; i < 10; i++) assert.equal(l.night(), '');
    assert.equal(l.S.food, 10, m);
  }
});

test('the 10 days a Prepper starts with never go bad', () => {
  const l = life('nightmare', 10, 1);
  l.S.food += 0;
  for (let i = 0; i < 6; i++) assert.equal(l.night(), '');
  assert.equal(l.S.food, 4);
  l.S.food += 6;
  l.night(); l.night(); assert.equal(l.night(), '3 days of food went bad.');
  assert.equal(l.S.food, 4);
});

test('one day of food a day is enough to never go hungry', () => {
  const l = life('nightmare', 0);
  for (let i = 0; i < 8; i++) { l.S.food += 1; l.night(); }
  assert.equal(l.box.died, '');
  l.night(); l.night(); l.night(); l.night();
  assert.match(l.box.died, /four days/);
});
