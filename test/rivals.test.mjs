import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const src = await read('biz.js'), trade = await read('trade.js'), ui = await read('bizui.js');
const pick = (re, s = src) => s.match(re)[0];
const NIGHT = { start: 2, giant: 0, riv: .18, max: 5 };
// One service company with a fixed roll. news collects the name of everybody who shows up
const game = (roll, m = NIGHT) => vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),S={day:50},rnd=(a,b)=>(a+b)/2,low1=x=>x,esc=x=>x,kName=()=>'cars',usd=x=>x,pl=(n,a,b)=>n+' '+(n===1?a:b||a+'s');
Math.random=()=>roll;const M=()=>m,news=[],kd=()=>SERV.sales,cityShare=()=>.2,mail=()=>{},headline=()=>{},wrongd=()=>{},fairOf=()=>1;
const newRival=(c,big)=>{const r={n:'R'+news.length,who:'solid',big:big?1:0,s:1,st:big?60:5,pr:big?.66:1,q:1,war:big?1:0};c.riv.push(r);news.push(r.n);return r};
${pick(/const SERV = \{[\s\S]*?\n(?=\/\* Manufacturing)/, trade)}
${pick(/^const RIVGAP[\s\S]*?^function softDay/m).replace(/function softDay$/, '')}
const ALLADS={small:['',0,1],large:['',0,2]},LOCS=[['',0,0]],skServ=()=>true,joinQ=()=>0;M().fade??=1.45;
${pick(/^const avgSk = .*$/m)}
const teamQ=c=>c.team?.82+.045*avgSk(c)+.03:1;
${pick(/^const pf = [\s\S]*?^const shareOf = .*$/m)}
${pick(/^const talk = .*$/m)}
${pick(/^function fade[\s\S]*?a\?0:1,100\)}$/m)}
${pick(/^const idleN = .*$/m, ui)}
;({S,rivalsDay,rivMin,idleN,news,RIVGAP,RIVTOP,RIVOK,BIGWAR,SERV,shareOf,fade,talk})`, { roll, m });
const co = (o) => ({ id: 1, n: 'Cars', t: 'Service', k: 'sales', price: 755, riv: [], dead: [], prods: [], rep: { profit: 1000 }, ...o });

test('a profit does not bring new rivals to a service company', () => {
  for (const roll of [.05, .12, .13, .2, .3]) {
    const [a, b] = [1000, -1000].map((profit) => { const g = game(roll); g.rivalsDay(co({ rep: { profit } }), []); return g.news.length; });
    assert.equal(a, b, 'roll ' + roll);
  }
});

test('newcomers leave time to breathe, and there are never more than three small ones', () => {
  const g = game(.06), c = co(), days = [];
  for (let i = 0; i < 40; i++) { g.S.day++; const n = g.news.length; g.rivalsDay(c, []); if (g.news.length > n) days.push(g.S.day); assert.ok(c.riv.length <= g.RIVTOP); }
  assert.ok(days.length > 1);
  assert.ok(days.every((d, i) => !i || d - days[i - 1] >= g.RIVGAP));
});

test('no rival sells below what the work costs, however low you go yourself', () => {
  const g = game(.001), c = co({ price: 400, riv: [{ n: 'A', who: 'cut', city: 1, s: 1, st: 1e6, pr: .9, q: 1, war: 0 }] }), low = g.rivMin(g.SERV.sales);
  assert.ok(low > .6 && low < .8);
  for (let i = 0; i < 60; i++) { g.S.day++; g.rivalsDay(c, []); assert.ok(c.riv.every((r) => r.pr >= low)); }
});

test('a huge company ends its price war after about two weeks, also in a game that was saved before', () => {
  const g = game(.9), c = co({ riv: [{ n: 'Lex', who: 'solid', big: 1, s: 2.4, st: 60, pr: .66, q: 1, war: 1 }] });
  for (let i = 0; i <= g.BIGWAR; i++) g.rivalsDay(c, []);
  assert.equal(c.riv[0].war, 0);
  assert.ok(c.riv[0].pr > .8);
});

test('the company page counts people who had nothing to do', () => {
  const g = game(.5), t = [1, 2, 3, 4, 5], n = (rep) => g.idleN({ t: 'Service', team: t, rep });
  assert.equal(n({ sold: 3, cap: 7, want: 3 }), 2);
  assert.equal(n({ sold: 7, cap: 7, want: 9 }), 0);
  assert.equal(n({ sold: 0, cap: 7, want: 0 }), 4);
});

test('when too many companies pile up, the smallest one closes, but never the last two', () => {
  const g = game(.075), c = co({ rivd: 50, riv: [.9, .5, .7, 1, .8].map((s, i) => ({ n: 'R' + i, who: 'solid', s, st: 5, pr: 1, q: 1, war: 0 })) });
  g.rivalsDay(c, []);
  assert.deepEqual([...c.riv.map((r) => r.n)], ['R0', 'R2', 'R3', 'R4']);
  for (let i = 0; i < 9; i++) g.rivalsDay(c, []);
  assert.equal(c.riv.length, g.RIVOK);
});

test('a cheaper rival barely hurts a company for people who want the best, but a better one does', () => {
  const g = game(.5), team = [8, 8, 8, 7, 6].map((sk) => ({ sk }));
  const share = (aim, r, q = 1.18, pop = 60) => g.shareOf({ t: 'Service', k: 'sales', aim, pop: [pop, 0, 0], riv: r ? [{ s: 1, q: 1, pr: 1, ...r }] : [], team }, .95, q, 0)[0];
  const lost = (aim, pop) => 1 - share(aim, { pr: .7 }, 1.18, pop) / share(aim, { pr: 1 }, 1.18, pop);
  assert.ok(lost('best') < .04, 'lost ' + lost('best'));
  assert.ok(lost('cheap', 15) > .1, 'lost ' + lost('cheap', 15));
  assert.ok(share('best', { q: 1.3 }) < share('best', { q: 1 }) - .1);
});

test('a name people know keeps bargain hunters too, but not if you ask far more yourself', () => {
  const g = game(.5), team = [8, 8, 8, 7, 6].map((sk) => ({ sk }));
  const share = (aim, pop, x, r = .95, k = {}) => g.shareOf({ t: 'Service', k: 'sales', aim, pop: [pop, 0, 0], riv: [{ s: 1, q: 1, pr: 1, ...x }], team, ...k }, r, 1.18, 0)[0];
  for (const aim of ['cheap', 'trust']) {
    const kept = (pop, x) => share(aim, pop, x) / share(aim, pop, {});
    assert.ok(kept(70, { pr: .75 }) > .95);
    assert.ok(kept(70, { pr: .66, s: 2.4 }) > kept(15, { pr: .66, s: 2.4 }) + .2);
    assert.ok(share(aim, 70, { pr: .75 }, 1.4) < share(aim, 70, {}) * .75);
  }
  assert.equal(share('cheap', 70, { pr: .75 }, .95, { t: 'Manufacturing' }) < share('cheap', 70, {}, .95, { t: 'Manufacturing' }) * .92, true);
});

test('news gets around over a few days, and forgetting stays slow until the fifth quiet day', () => {
  const g = game(.5), c = { t: 'Service', ads: [], loc: 0, quiet: 0, pop: [60, 0, 0] }, drop = [];
  g.talk(c, -3);
  assert.equal(c.pop[0], 60);
  for (let i = 0; i < 6; i++) { const p = c.pop[0]; g.fade(c); drop.push(p - c.pop[0]); }
  assert.ok(drop.slice(0, 4).every((d) => d < 6), drop.join());
  assert.ok(drop[4] > 10, drop.join());
  assert.ok(Math.abs(c.buzz) < .5);
});
