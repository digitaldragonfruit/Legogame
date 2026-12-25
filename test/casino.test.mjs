import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const [core, cash, casino] = await Promise.all(['core.js', 'cash.js', 'casino.js'].map(read));
const line = (k) => core.match(new RegExp(`^const ${k} = .*$`, 'm'))[0];
const helpers = [line('pick'), line('usd'), line('rnd'), line('pl')].join('\n');
const table = (S = {}) => vm.runInNewContext(`const LIVE={},SH={},A={},U={},D={},SEES=/x/,sheet=(...a)=>{U.sheet=a},M=()=>({c:0,n:'Normal'}),val=v=>+v;\n${helpers}\n${cash}\n${casino.replace("'use strict';", '')}
;({ S, A, D, U, cash, handScore, handCat, handName, newHand, playHand, actHand, potOf, inHand, payHand, topBet, minBet, sayRoll, bjSum, bjPay, bjCount, cardMix, cas, chipsIn, chipsOut, TABLES })`, {
  S: { day: 1, cashOut: 0, hot: 0, dirty: 0, hotDays: 0, jail: 0, skills: { Debate: 4, Social: 3, Intelligence: 2 }, ...S },
});
const g = table();
const cards = (t) => t.split(' ').map((c) => '23456789TJQKA'.indexOf(c[0]) * 4 + 'shdc'.indexOf(c[1]));
const v = (t) => g.handScore(cards(t));

test('better Hold’em hands beat worse ones, and kickers decide', () => {
  const down = ['As Ks Qs Js Ts 2h 3d', '5s 4s 3s 2s As Kh Kd', '9s 9h 9d 9c Kh 2s 3s', 'As Ah Ad Ks Kh 2s 3d', 'Ks Kh Kd As Ah Ad 2c'.replace('Ad 2c', '2c 3d'),
    'As Js 9s 5s 3s Kh Qd', '9s 8h 7d 6c 5s 5h 2d', '5s 4h 3d 2c As Kh Kd'.replace('Kd', '9d'), '7s 7h 7d As Kh 2c 4d', 'As Ah Ks Kh Qd Qs 2c', 'As Ah Ks Kh Jd 2s 3c', 'As Ah Ks 9h 5d 2s 3c', 'As Ah Ks 8h 5d 2s 3c', 'As Kh 9s 8h 5d 2s 3c'].map(v);
  for (let i = 1; i < down.length; i++) assert.ok(down[i - 1] > down[i], `hand ${i} should lose to the one before it`);
  assert.equal(v('As Kh Qd Js Tc 2h 3d'), v('Ad Ks Qh Jc Th 2s 3c'));
  assert.equal(g.handName(cards('As Ah Ks 9h 5d')), 'A pair of aces');
});

test('people all in for less only win what they could match', () => {
  const p = (tot, c, out = 0) => ({ st: 0, tot, bet: 0, out, c: cards(c) });
  const h = { board: cards('2s 7h 9d Jc 3s'), p: [p(1000, 'Kh Qd'), p(200, 'As Ah'), p(1000, 'Js 4d'), p(400, '2h 2d', 1)] };
  g.payHand(h);
  assert.deepEqual(h.p.map((x) => x.st), [0, 800, 1800, 0]);
});

test('no chips appear or disappear in 2,000 hands, and every hand ends', () => {
  for (let k = 0; k < 2000; k++) {
    const t = k % 3, bb = g.TABLES[t][2], st = [0, 1, 2, 3].slice(0, 2 + (k % 3)).map((i) => bb * (1 + Math.floor(Math.random() * 40)) + (i ? 0 : 50));
    const h = g.newHand(t, st.map((s, i) => ({ n: 'P' + i, r: i, st: s })), k), all = st.reduce((a, b) => a + b);
    let turns = 0;
    for (g.playHand(h, 4); !h.over; g.playHand(h, 4)) {
      assert.equal(h.q[0], 0);
      assert.ok(++turns < 40, 'the hand never ends');
      const x = Math.random(), can = g.topBet(h, 0) > h.cur;
      h.q.shift();
      g.actHand(h, 0, x < 0.15 ? 'fold' : x < 0.7 || !can ? 'call' : 'raise', x > 0.9 ? 1e9 : g.minBet(h, 0));
    }
    assert.equal(h.p.reduce((a, p) => a + p.st, 0), all);
    assert.ok(h.p.every((p) => p.st >= 0 && p.st % 50 === 0));
  }
});

test('Debate makes a bluff easier, one step every 3 levels', () => {
  assert.deepEqual([0, 3, 6, 9, 12, 16].map((d) => g.sayRoll(d, 0)), [6, 5, 4, 3, 2, 2]);
  assert.equal(g.sayRoll(9, 2), 5);
  assert.equal(g.sayRoll(0, 3), 6);
});

test('blackjack counts aces and pays the right amounts', () => {
  assert.deepEqual(['As Kh', 'As Ah 9d', 'As 6h Kd', 'Ks Qh 5d'].map((t) => g.bjSum(cards(t))), [21, 21, 17, 25]);
  const pay = (you, dealer, split) => g.bjPay({ c: cards(you), b: 100 }, cards(dealer), split);
  assert.deepEqual([pay('As Kh', 'Ks 9h'), pay('As Kh', 'Ad Kd'), pay('Ks 5h 6d', 'As Kd'), pay('Ks 9h', 'Kd 9d'), pay('Ks 9h', 'Kd 6d Kc'), pay('Ks 9h 5d', 'Kd 6d Kc'), pay('As Kh', 'Ks 9h', true)], [250, 100, 0, 100, 200, 0, 200]);
  assert.equal(g.bjCount(g.cardMix(2)), 0);
});

test('chips keep track of whose money it was', () => {
  const t = table({ cashOut: 300, hot: 600, hotDays: 3 });
  t.chipsIn(800);
  assert.equal(t.cash(), 100);
  t.S.cas.ch += 500;
  assert.equal(t.chipsOut(), 1300);
  assert.deepEqual([t.S.cashOut, t.S.hot, t.S.dirty, t.S.hotDays], [300, 600, 500, 3]);
  t.chipsIn(1400);
  t.S.cas.ch = 100;
  t.chipsOut();
  assert.equal(t.cash(), 100);
});

test('a hand you walk away from waits for you, and you can’t cash out in the middle', () => {
  const t = table({ cashOut: 1000 });
  t.D.cch = 1000;
  t.A.chipbuy();
  t.S.cas.b = { d: cards('Ks 5h'), h: [{ c: cards('9s 5d'), b: 100 }], i: 0 };
  t.A.chipout();
  assert.equal(t.cash(), 0);
  assert.equal(t.S.cas.ch, 1000);
  t.A.bjstand();
  assert.equal(t.S.cas.b, null);
  t.A.chipout();
  assert.ok(t.cash() >= 900);
});
