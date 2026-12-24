import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Load only the learning rules out of the phone's scripts
const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const [data, net] = await Promise.all(['data.js', 'net.js'].map(read));
const rules = net.slice(net.indexOf('const LESSON = '), net.indexOf('\n\n', net.indexOf('const LESSON = ')));
const player = (les) => {
  const S = { day: 1, food: 5, skills: {}, les };
  const A = { lvl: (k) => { S.skills[k]++; } };
  const box = { document: {}, S, A, SH: {}, NET: { many: () => false }, U: {}, D: {}, ONLINE: true, offToday: () => S.dayoff === S.day, banner() {}, passT: (n) => { S.passed = (S.passed || 0) + n; }, sheet() {}, trainFee: () => 0,
    pl: (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, btn: (t) => t + '\n', opt: (on, a, t, s, v) => `${t} ${s} ${v}\n`, kv: (a, b) => `${a} ${b}\n` };
  const { LIB, HOW } = vm.runInNewContext(data + '\n' + rules + '\n;({ LIB, HOW })', box);
  for (const k of Object.keys(HOW)) S.skills[k] = 1;
  return { S, A, SH: box.SH, D: box.D, LIB, HOW };
};

test('each subject takes the days of study the rules say', () => {
  for (const k of Object.keys(player().LIB)) {
    const p = player();
    assert.match(p.HOW[k], /library/, k);
    for (let i = 0; i < p.LIB[k]; i++) { assert.equal(p.S.skills[k], 1, k); p.A.lvl(k, '0', '1'); p.S.day++; }
    assert.equal(p.S.skills[k], 2, k);
    assert.equal(p.S.les[k], 0, k);
  }
});

test('days studied before subjects could be picked still count', () => {
  const p = player({ Intelligence: 2 });
  p.A.study();
  assert.match(p.SH.study(), /Intelligence Level 1 1 day left/);
  p.A.lvl('Intelligence', '0', '1');
  assert.equal(p.S.skills.Intelligence, 2);
});

test('one subject a day, or two with the day off', () => {
  const p = player();
  p.A.lvl('Medical', '0', '1');
  p.A.study(); p.A.stpick('Debate');
  assert.match(p.SH.study(), /already learned something today/);
  p.S.dayoff = 1;
  assert.match(p.SH.study(), /Study Debate for 2 minutes/);
});

test('studying takes 2 minutes of the day, and practicing somewhere else takes none', () => {
  const p = player();
  p.A.lvl('Technology', '0');
  assert.equal(p.S.passed, undefined);
  p.S.day++;
  p.A.lvl('Technology', '0', '1');
  assert.equal(p.S.passed, 120);
});
