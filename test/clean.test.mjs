import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const src = (await read('cash.js') + await read('under.js')).replaceAll("'use strict';", '');
const RULES = `const LIVE={},SH={},A={},U={},D={},V={},FEND={},SEES=/x/,$=()=>null,document={addEventListener(){}},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),
usd=n=>'$'+n,esc=String,rnd=(a,b)=>a+(b-a)*Math.random(),ri=(a,b)=>Math.floor(rnd(a,b+1)),M=()=>({flag:0,start:1,c:0}),tx=(t,n)=>{S.bank+=n},mail=()=>{},morals=()=>{},wrongd=()=>{},lawyer=()=>{},headline=()=>{},startCase=()=>{},sheet=()=>{},
PROD=[['Glow',140,0,20]],SITE=[['Camper',8000,14]],SUPS=[['','',.16,1.6]],LABQ=[[]];`;
// A car wash that took in $1,000 yesterday, half of it in real cash
const life = (S, co = {}) => vm.runInNewContext(`${RULES}\n${src}\n;({ S, setWash, washN, washFix, washMorning, labMorning, pool })`, {
  S: { bank: 0, cashOut: 0, hot: 0, dirty: 5000, hotDays: 0, stash: 0, stars: 0, day: 1, props: [], fam: { w: 0, e: 0 }, pact: { w: 0, e: 0 }, skills: { Intelligence: 5, Medical: 0 }, lab: null,
    cos: [{ id: 1, n: 'Wash', t: 'Service', live: 1, cash: 0.5, rep: { rev: 1000 }, ...co }], ...S } });

test('the amount you type is what gets cleaned each day', () => {
  const p = life(), c = p.S.cos[0];
  p.setWash(c, '350');
  assert.equal(p.washN(c), 350);
  p.setWash(c, '9999999');
  assert.equal(c.washD, 1500);
  p.setWash(c, 'abc');
  assert.equal(p.washN(c), 0);
});

test('a normal amount stays normal on a slow day, and a closed business cleans nothing', () => {
  const p = life(), c = p.S.cos[0];
  p.setWash(c, 500);
  c.rep.rev = 620;
  assert.equal(p.washN(c), 300);
  c.rep.rev = 0;
  assert.equal(p.washN(c), 0);
});

test('games that kept a percentage get the same amount in dollars', () => {
  const p = life({}, { wash: 73 }), c = p.S.cos[0];
  p.washFix();
  assert.deepEqual([c.washD, c.wash], [350, undefined]);
});

test('selling and cleaning for 200 days never leaves less than a $50 piece', () => {
  for (let g = 0; g < 10; g++) {
    const p = life({ dirty: 3000, lab: { n: 'Glow', prod: 0, site: 0, st: 0, pur: 50, eq: 1, sup: 0, ptr: { n: 'Walt', sk: 5, cut: 30, tr: 90 }, deal: 2, terr: { w: 5, e: 5 }, heat: 0, q: 0, L: [], pause: 0 } });
    p.setWash(p.S.cos[0], 250);
    for (let d = 0; d < 200 && p.S.lab; d++) {
      p.S.day++;
      p.S.lab.heat = 0;
      p.labMorning([]);
      p.washMorning([]);
      assert.equal(p.S.dirty % 50, 0);
      assert.ok(p.S.dirty >= 0);
    }
  }
});
