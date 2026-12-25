import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/cash.js', import.meta.url), 'utf8');
const gun = () => ({ id: 1, n: 'Pistol', v: 1800, k: 'gun', w: 'Compact pistol', from: 'Gun Shop', d: 1 });
// roll is what every random number comes out as. 0 means whatever can happen does
const home = (start, roll = 0) => {
  const math = Object.assign(Object.create(Math), {});
  for (const k of ['min', 'max', 'ceil', 'round', 'floor']) math[k] = Math[k];
  math.random = () => roll;
  const box = { Math: math, S: { day: 5, mode: 'nightmare', stars: 0, stash: 0, items: [gun()], arms: [], arm: '', cases: [], sleep: '', ...start }, shown: [], mails: [], cases: [] };
  return vm.runInNewContext(`const LIVE={},SH={},A={},U={},D={},SEES=/x/,MODES={easy:1,normal:1,hard:1,nightmare:1},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),
low1=t=>t[0].toLowerCase()+t.slice(1),loud=(...a)=>shown.push(a),mail=(...a)=>mails.push(a),lawyer=()=>{},lentW=()=>0,leaseBy=()=>({i:0}),llOf=()=>({n:'Ana Reed'}),plN=()=>'a small house',llK=()=>S.like||0,
startCase=c=>{if(c.role==='accused')raided(c);cases.push(c);return c};\n${file}
;({ S, cases, shown, mails, startCase, raidMorning, onYou, canSearch })`, box);
};
const charge = (p, ev, jail = 15) => p.startCase({ role: 'accused', vs: 'Lego City Police', ev, jail });

test('a witness is not enough to search your home', () => {
  const p = home();
  const c = charge(p, [['Witness', 3], ['Footprints', 1]]);
  assert.equal(p.S.items.length, 1);
  assert.equal(c.ev.length, 2);
  assert.match(c.srch, /isn’t enough for a warrant/);
});

test('proof that ties you to it gets them a warrant, and you are told why', () => {
  for (const e of ['Video proof', 'Fingerprints', 'Caught at the scene', 'Someone read your plate', 'Confession from Rex', 'Suspicious purchases: mask', 'Your car was found with no plate']) {
    const p = home(), c = charge(p, [['Witness', 3], [e, 2]]);
    assert.equal(p.S.items.length, 0, e);
    assert.match(c.ev.at(-1)[0], /^Found at your place: pistol/);
    assert.ok(p.shown[0][1].includes(e.slice(1)), e);
    assert.match(p.S.lost.l, /pistol/);
  }
});

test('a warrant can still miss what you hid, and small crimes never get one', () => {
  const p = home({ stash: 2 }, 0.5);
  assert.match(charge(p, [['Video proof', 2]]).srch, /didn’t find/);
  assert.equal(p.S.items.length, 1);
  const q = home();
  charge(q, [['Video proof', 2]], 3);
  assert.equal(q.S.items.length, 1);
});

test('nobody walks into a home you own, however long you wait', () => {
  const p = home();
  for (let i = 0; i < 50; i++) p.raidMorning([]);
  assert.equal(p.S.items.length, 1);
});

test('a landlord finds what is under the bed, but not what you moved', () => {
  const p = home({ ls: 3, sleep: 'a small house' }), o = [];
  p.raidMorning(o);
  assert.equal(p.S.items.length, 0);
  assert.equal(p.cases.length, 1);
  const q = home({ ls: 3, sleep: 'a small house', stash: 1 });
  q.raidMorning([]);
  assert.equal(q.S.items.length, 1);
});

test('a landlord who likes you warns you first', () => {
  const p = home({ ls: 3, sleep: 'a small house', like: 80 });
  p.raidMorning([]);
  assert.equal(p.S.items.length, 1);
  assert.equal(p.mails.length, 1);
  p.S.day++;
  p.raidMorning([]);
  assert.equal(p.S.items.length, 0);
});

test('4 stars is enough for a warrant', () => {
  const p = home({ stars: 4 });
  assert.equal(p.canSearch()[2], 1);
  p.raidMorning([]);
  assert.equal(p.S.items.length, 0);
});

test('police on the street only see what you carry', () => {
  assert.equal(home().onYou(), false);
  assert.equal(home({ arm: 'Compact pistol' }).onYou(), true);
});
