import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const biz = await readFile(new URL('../public/biz.js', import.meta.url), 'utf8');
const g = vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),M=()=>({mkt:1.16}),PROGS=[['Simple app',32,1000,250]],kd=c=>c.t==='Service'?{sz:.8,cap:1}:c.t==='Software'?{}:{comp:1.05},likeShare=(c,a)=>a<=(c.reach||0)?.26:0;
${biz.match(/^const AREAN = [\s\S]*?^const shareW = .*$/m)[0]}
;({cityShare,shareW,byArea,oldSold})`, {});
const riv = [{ s: 1 }, { s: 1 }];
const factory = (o) => ({ t: 'Manufacturing', live: 1, reach: 0, riv, hist: [], prods: [{ on: 1, F: 3000, last: 1 }], progs: [], ...o });

test('a weapons company that sold 5 pistols has a tiny part of the city, and nothing before that', () => {
  assert.equal(g.shareW(factory({ slog: [] })), '0');
  const s = g.cityShare(factory({ slog: [[15000, 0, 0]] }));
  assert.ok(s > 0 && s < .03, String(s));
});

test('the share follows what was sold and never reaches the whole city', () => {
  const at = (n) => g.cityShare(factory({ slog: Array(7).fill([n, 0, 0]) }));
  assert.ok(at(3000) < at(30000) && at(30000) < at(90000));
  assert.ok(at(90000) > .3 && at(1e7) < 1);
  const cars = g.cityShare({ t: 'Service', live: 1, reach: 0, riv, slog: Array(7).fill([26, 0, 0]) });
  assert.ok(cars > .4 && cars < .65, String(cars));
});

test('selling outside the city never costs you the city, and closed markets stay at 0', () => {
  assert.deepEqual([...g.byArea(10, [8, 0, 0])], [10, 0, 0]);
  const [a, b, c] = g.byArea(10, [8, 10, 30]);
  assert.equal(a, 8); assert.equal(b, .5); assert.equal(c, 1.5);
  assert.equal(g.cityShare(factory({ slog: [[9e4, 9e4, 0]] }), 1), 0);
});

test('a saved company from before this counts what it sold yesterday', () => {
  const s = g.cityShare(factory({ rep: { sold: 1 }, hist: Array(14).fill(0) }));
  assert.ok(s > .01 && s < .05, String(s));
  assert.equal(g.cityShare(factory({})), 0);
});
