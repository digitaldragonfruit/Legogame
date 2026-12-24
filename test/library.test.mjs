import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Load only the learning rules out of the phone's scripts
const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const [data, net] = await Promise.all(['data.js', 'net.js'].map(read));
const from = net.indexOf('/* getting better at things'), rules = net.slice(from, net.indexOf('/* the Party app */', from));
const player = (les, many = false) => {
  const S = { day: 1, food: 5, left: 360, skills: {}, les, paid: 0, at: 'bar' };
  const A = { lvl: (k) => { S.skills[k]++; } };
  const box = { document: {}, S, A, SH: {}, U: {}, D: {}, ONLINE: true, NET: { many: () => many }, banner() {}, sheet() {}, trainFee: () => 0,
    passT: (n) => { if (!many) S.left = Math.max(Math.min(20, S.left), S.left - n); }, pay: (n, t, f) => { S.paid += n; f(); }, dn: () => 'day',
    mmss: (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'), usd: (n) => '$' + n, pl: (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, nm: (b) => b, areaOf: () => '', an: (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w,
    btn: (t) => `[${t}]`, row: (t) => t + '\n', card: (h) => h + '\n', box: (h) => h, sm: (t) => t, opt: (on, a, t, s, v) => `${t} ${s} ${v}\n`, kv: (a, b) => `${a} ${b}\n` };
  const all = vm.runInNewContext(data + '\n' + rules + '\n;({ LIB, HOW, NOPRAC, lesN, sessT, coachT, coachFee })', box);
  for (const k of Object.keys(all.HOW)) S.skills[k] = 1;
  return { S, A, SH: box.SH, D: box.D, ...all };
};
const SKILLS = Object.keys(player().HOW);

test('each subject takes the library sessions the rules say, 2 minutes each', () => {
  for (const k of Object.keys(player().LIB)) {
    const p = player(), n = p.LIB[k];
    p.S.left = 1000;
    for (let i = 0; i < n; i++) { assert.equal(p.S.skills[k], 1, k); p.A.lvl(k, '0', '1'); }
    assert.equal(p.S.skills[k], 2, k);
    assert.equal(p.S.les[k], 0, k);
    assert.equal(p.S.left, 1000 - 120 * n, k);
  }
});

test('days studied in a saved game still count', () => {
  const p = player({ Intelligence: 2 });
  p.A.study();
  assert.match(p.SH.study(), /Intelligence Level 1 1 session left/);
  p.A.lvl('Intelligence', '0', '1');
  assert.equal(p.S.skills.Intelligence, 2);
});

test('you can work on as many skills as there is time for, and no more', () => {
  const p = player();
  p.A.lvl('Technology', '0'); p.A.lvl('Farming', '0', '1');
  assert.equal(p.S.left, 120);
  p.A.lvl('Fighting', '0');
  assert.deepEqual([p.S.skills.Technology, p.S.skills.Farming, p.S.skills.Fighting], [2, 2, 2]);
  p.A.lvl('Aiming', '0');
  p.A.coach('Aiming');
  assert.equal(p.S.skills.Aiming, 1);
  assert.equal(p.S.paid, 0);
  assert.match(p.SH.train('Aiming'), /only 0:20 left of the day/);
});

test('three times out with people is a level of Social, 1 minute each', () => {
  const p = player();
  p.A.lvl('Social', '0'); p.A.lvl('Social', '0');
  assert.equal(p.S.skills.Social, 1);
  p.A.lvl('Social', '0');
  assert.equal(p.S.skills.Social, 2);
  assert.equal(p.S.left, 180);
});

test('a coach can teach every skill, always quicker than learning alone, and costs more each level', () => {
  for (const k of SKILLS) {
    const p = player(), first = p.coachFee(k);
    assert.ok(p.coachT(k) < p.lesN(k) * p.sessT(k), k);
    assert.match(p.SH.train(k), /Hire an? /, k);
    p.A.coach(k);
    assert.equal(p.S.skills[k], 2, k);
    assert.equal(p.S.paid, first, k);
    assert.equal(p.S.left, 360 - p.coachT(k), k);
    assert.ok(p.coachFee(k) > first, k);
    p.S.skills[k] = 16;
    p.A.coach(k);
    assert.equal(p.S.skills[k], 16, k);
    assert.equal(p.S.paid, first, k);
  }
});

test('in a party the clock stays put, but you have to wait for one session to end', () => {
  const p = player({}, true);
  p.A.lvl('Fighting', '0'); p.A.lvl('Aiming', '0');
  assert.equal(p.S.left, 360);
  assert.equal(p.S.skills.Fighting, 2);
  assert.equal(p.S.skills.Aiming, 1);
  assert.match(p.SH.train('Aiming'), /still busy for 2:00/);
  p.S.busyT = Date.now() - 1;
  p.A.lvl('Aiming', '0');
  assert.equal(p.S.skills.Aiming, 2);
});
