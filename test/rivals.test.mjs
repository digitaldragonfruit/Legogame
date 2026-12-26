import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const src = await read('biz.js'), trade = await read('trade.js'), ui = await read('bizui.js');
const pick = (re, s = src) => s.match(re)[0];
const NIGHT = { start: 2, giant: 0, riv: .18, max: 5 };
// One service company with a fixed roll. news collects the name of everybody who shows up
const game = (roll, m = NIGHT) => vm.runInNewContext(`const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),S={day:50},rnd=(a,b)=>(a+b)/2,low1=x=>x,esc=x=>x,kName=()=>'cars',usd=x=>x,pl=(n,a,b)=>n+' '+(n===1?a:b||a+'s');
Math.random=()=>roll;const M=()=>m,news=[],kd=()=>SERV.sales,cityShare=()=>.2,mail=()=>{},headline=()=>{},wrongd=()=>{},fairOf=()=>1;
const newRival=(c,big)=>{const r={n:'R'+news.length,who:'solid',big:big?1:0,s:1,st:big?60:5,pr:big?.66:1,q:1,war:big?1:0};c.riv.push(r);news.push(r.n);return r};
${pick(/const SERV = \{[\s\S]*?\n(?=\/\* Manufacturing)/, trade)}
${pick(/^const RIVGAP[\s\S]*?^function softDay/m).replace(/function softDay$/, '')}
${pick(/^const idleN = .*$/m, ui)}
;({S,rivalsDay,rivMin,idleN,news,RIVGAP,RIVTOP,BIGWAR,SERV})`, { roll, m });
const co = (o) => ({ id: 1, n: 'Cars', t: 'Service', k: 'sales', price: 755, riv: [], dead: [], prods: [], rep: { profit: 1000 }, ...o });

test('a profit does not bring new rivals to a service company', () => {
  for (const roll of [.05, .12, .13, .2, .3]) {
    const [a, b] = [1000, -1000].map((profit) => { const g = game(roll); g.rivalsDay(co({ rep: { profit } }), []); return g.news.length; });
    assert.equal(a, b, 'roll ' + roll);
  }
});

test('newcomers leave time to breathe, and there are never more than four small ones', () => {
  const g = game(.1), c = co(), days = [];
  for (let i = 0; i < 120; i++) { g.S.day++; const n = c.riv.length; g.rivalsDay(c, []); if (c.riv.length > n) days.push(g.S.day); }
  assert.equal(c.riv.length, g.RIVTOP);
  assert.ok(days.every((d, i) => !i || d - days[i - 1] >= g.RIVGAP));
});

test('no rival sells below what the work costs, however low you go yourself', () => {
  const g = game(.001), c = co({ price: 400, riv: [{ n: 'A', who: 'cut', s: 1, st: 1e6, pr: .9, q: 1, war: 0 }] }), low = g.rivMin(g.SERV.sales);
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
