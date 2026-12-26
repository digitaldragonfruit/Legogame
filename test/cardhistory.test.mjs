import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/crime.js', import.meta.url), 'utf8');
const game = (S = {}) => vm.runInNewContext(`const V={},SH={},A={},U={},S={day:4,gear:['Mask','Gloves'],card:{Mask:1},stars:0,clean:3,must:null,look:{sus:['Mask']},skills:{Technology:0},...${JSON.stringify(S)}};
const GEAR={Mask:[50,'Needed','',0],Gloves:[50,'Fine','4:1',0]},M=()=>({c:0,sus:2}),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),pl=(n,a)=>n+' '+a+(n===1?'':'s'),low1=t=>t.toLowerCase(),sP=n=>n,val=Number,passT=()=>{};
let how='cash';const sheet=(...a)=>{U.sheet=a},must=(...a)=>{S.must=a;sheet(...a)},met=()=>{S.must=null},pay=(n,t,f)=>f(how);A.close=()=>{U.sheet=null};
${file}
;({ S, U, A, sus, cardMorning, by: h => { how = h } })`);

test('dumped gear stays on your card for 3 days, and buying it again with cash doesn’t bring it back', () => {
  const g = game();
  g.A.dump('Mask');
  assert.deepEqual([...g.S.gear], ['Gloves']);
  g.A.gear('Mask');
  for (const left of [1, 1, 0]) {
    g.S.day++;
    g.cardMorning([]);
    assert.equal(g.sus().length, left);
  }
  assert.ok(g.S.gear.includes('Mask'));
});

test('buying it again by card starts a new record that doesn’t fade', () => {
  const g = game();
  g.A.dump('Mask');
  g.by('card');
  g.A.gear('Mask');
  g.S.day += 9;
  g.cardMorning([]);
  assert.deepEqual([...g.sus()], ['Mask']);
});

test('a hacker who gets in erases everything, also for last night’s crime', () => {
  const g = game();
  g.A.wipepay();
  g.A.wipego(3);
  assert.equal(g.sus().length, 0);
  assert.equal(g.S.look.sus.length, 0);
  assert.equal(g.S.stars, 0);
  assert.equal(g.S.gear.length, 2);
});

test('a failed wipe keeps the record, adds one star, and can’t be tried again that day', () => {
  const g = game();
  g.A.wipepay();
  g.A.wipego(2);
  g.A.wipego(6);
  g.A.wipepay();
  g.A.wipego(6);
  assert.equal(g.S.stars, 1);
  assert.equal(g.sus().length, 1);
});
