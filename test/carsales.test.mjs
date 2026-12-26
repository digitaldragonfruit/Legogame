import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const src = await readFile(new URL('../public/biz.js', import.meta.url), 'utf8');
const pick = (re) => src.match(re)[0];
const at = vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wF=w=>w.flaw==='slow'?.75:1,botWork=()=>0,helpW=()=>0,trainOff=()=>.8,doers=c=>c.team,paceOf=()=>1,fineOf=()=>0,S={day:5};
${pick(/^const workOf = .*$/m)}\n${pick(/^const seenOf = .*$/m)}\n${pick(/^const teamWork = .*$/m)}\n${pick(/^function shareWork[\s\S]*?return n\}$/m)}\n${pick(/^const slowBy = .*$/m)}
;({ workOf, seenOf, teamWork, shareWork, slowBy })`, {});
const share = (O, room) => [...at.shareWork(O, room)];
const team = (...sk) => sk.map((sk, i) => ({ n: 'W' + i, sk, mood: 80 }));

test('five happy, skilled salespeople can sell 7 cars on a normal day, and training holds them back', () => {
  const c = { team: team(8, 8, 8, 7, 6) };
  assert.equal(Math.floor(at.teamWork(c)), 7);
  c.cm = -3.2;
  for (const w of c.team.slice(0, 4)) w.trd = 4;
  assert.ok(at.teamWork(c) < 4);
  assert.deepEqual({ ...at.slowBy(c), tr: at.slowBy(c).tr.length }, { tr: 4, off: 0, sad: 0, slow: 0 });
});

test('a small team that sells five things still sells something', () => {
  const O = Array.from({ length: 5 }, () => ({ w: 1, F: 1 }));
  assert.equal(share(O, 2.9).reduce((a, b) => a + b), 2);
});

test('nobody does more work than there is time for, or sells more than people want', () => {
  for (let room = 0; room < 12; room += .35) for (const w of [[4, 0, 3], [9, 2, 1], [1, 6, 5]]) {
    const O = w.map((w, i) => ({ w, F: [1, 2.2, .5][i] })), n = share(O, room);
    assert.ok(n.every((x, i) => x >= 0 && x <= O[i].w));
    const work = n.reduce((t, x, i) => t + x * O[i].F, 0);
    assert.ok(work <= room + 1e-6);
    if (n.some((x, i) => x < O[i].w)) assert.ok(O.every((o, i) => n[i] === o.w || room - work < o.F));
  }
});

test('a slow worker looks normal until people complain', () => {
  const w = { sk: 6, mood: 80, flaw: 'slow' };
  assert.ok(at.workOf(w) < at.seenOf(w));
  assert.equal(at.workOf(w), at.seenOf({ ...w, caught: 1 }));
});
