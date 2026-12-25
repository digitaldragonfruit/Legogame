import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Finding out who framed you, on its own, with small stand-ins for the rest of the phone
const src = await readFile(new URL('../public/framed.js', import.meta.url), 'utf8');
const game = (S = {}) => {
  const box = { A: {}, SH: {}, FEND: {}, D: {}, FN: ['Zara'], U: {}, S: { day: 9, bank: 1e4, name: 'Me', stars: 0, spouse: 0, dating: 0, skills: { Intelligence: 0, Social: 0 }, inbox: [], wrong: [], people: [], cases: [], ...S },
    per: (id) => box.S.people.find((p) => p.id === id), any: (l) => l[0], heldP: () => false, has: () => true, nm: (b) => b, low1: (t) => t, tx: (t, n) => { box.S.bank += n; }, passT() {}, val: Number, morals() {}, headline() {}, mail() {}, cl: (x, a, b) => Math.min(b, Math.max(a, x)), sheet: (...a) => { box.last = a; }, met: 0,
    fnOf: (p) => p.n.split(' ')[0], usd: String, bed: '', startCase: (c) => { c = { id: 50 + box.S.cases.length, ...c }; box.S.cases.push(c); return c; }, lawyer() {}, itsMe: () => true,
    newPerson: (o) => { const p = { id: box.S.people.length + 1, n: 'Ann Stranger' + box.S.people.length, tr: 0, kn: 0, met: 0, lv: 4, j: 'Baker', at: 'bar', ...o }; box.S.people.push(p); return p; } };
  box.A.kase = () => {}; box.A.close = () => { box.last = ['close']; };
  return Object.assign(box, vm.runInNewContext(src + ';({ frClue, frP, frOld, framed, frWon })', box));
};

test('two clues find the person, make them an enemy, and take the lie out of the case', () => {
  const g = game(); g.framed([]);
  assert.equal(g.S.frm.sus.length, 3);
  g.frClue(); assert.equal(g.S.frm.known, 0);
  g.frClue(); assert.equal(g.S.frm.known, 1);
  assert.ok(g.frP().tr <= -70 && g.frP().met);
  assert.equal(g.S.cases[0].ev.length, 0);
});

test('a case from before this existed can be investigated too, and only once', () => {
  const g = game({ inbox: [{ b: 'Somebody told the police you did it. You didn’t, so let’s prove it.' }] });
  assert.ok(g.frOld()); g.A.framer(); assert.ok(g.frP());
  g.A.frlet(); assert.equal(g.frP(), null); assert.ok(!g.frOld());
});

test('each place gives one try a day', () => {
  const g = game(); g.framed([]);
  g.A.frlooked('cop', 1); assert.equal(g.S.bank, 8000);
  g.A.frlooked('cop', 6); assert.equal(g.S.bank, 8000); assert.equal(g.S.frm.clr.length, 0);
});

test('you can take them to court once, and winning ends it', () => {
  const g = game(); g.framed([]); g.frClue(); g.frClue();
  g.A.frsue(); g.A.frsue();
  assert.equal(g.S.cases.filter((k) => k.frm).length, 1);
  assert.match(g.frWon(), /going to jail/); assert.equal(g.frP(), null);
});
