import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/cash.js', import.meta.url), 'utf8');
const pile = (start) => vm.runInNewContext(`const tx=(t,n)=>{S.bank=(S.bank||0)+n},LIVE={},SH={},A={},U={},D={},SEES=/x/,usd=n=>'$'+n,sheet=(...a)=>{U.sheet=a},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),M=()=>({flag:1.8}),mail=(...m)=>S.inbox.push(m);\n${file}
;({ flagP, ownFreeze, S, A, D, U, cash, tidyCash, tookCash, spendCash, coolCash, seizeHot })`, { S: { cashOut: 0, hot: 0, dirty: 0, hotDays: 0, jail: 0, ...start } });

test('stolen money that cools off is still in the pile', () => {
  const p = pile({ cashOut: 300, hot: 600, hotDays: 3 }), o = [];
  for (let i = 0; i < 4; i++) p.coolCash(o);
  assert.equal(p.cash(), 900);
  assert.equal(p.S.hot, 0);
  assert.equal(o.length, 1);
});

test('spending uses up stolen money before your own', () => {
  const p = pile({ cashOut: 300, hot: 600, hotDays: 3 });
  p.spendCash(600);
  for (let i = 0; i < 4; i++) p.coolCash([]);
  assert.deepEqual([p.S.cashOut, p.S.hot, p.S.dirty, p.cash()], [300, 0, 0, 300]);
});

test('the police say how much stolen money they kept, and it never cools in jail', () => {
  const p = pile({ cashOut: 300, hot: 600, hotDays: 1, jail: 5 });
  p.coolCash([]);
  assert.match(p.seizeHot(), /\$600/);
  assert.equal(p.cash(), 300);
  assert.equal(p.seizeHot(), '');
});

test('counting your pile fixes the number and goes back to the deposit', () => {
  const p = pile({});
  p.A.cashfix('dep');
  p.D.cx = 300;
  p.A.cashset('dep');
  assert.equal(p.cash(), 300);
  assert.deepEqual([...p.U.sheet], ['dep']);
});

test('the pile stays in steps of $50, and change goes to the bank', () => {
  const p = pile({ cashOut: 300, dirty: 200 });
  assert.match(p.tookCash(130), /took \$150 .* \$20 of change/);
  p.spendCash(130);
  assert.deepEqual([p.S.dirty, p.S.cashOut, p.S.bank], [50, 300, 20]);
  p.D.cx = 412;
  p.A.cashset();
  assert.equal(p.cash(), 400);
});

test('odd piles from older games are rounded', () => {
  const p = pile({ cashOut: 312.4, hot: 20, hotDays: 2, dirty: 1234 });
  p.tidyCash();
  assert.deepEqual([p.S.cashOut, p.S.hot, p.S.dirty, p.S.hotDays], [300, 0, 1250, 0]);
});

test('your own money never gets a deposit flagged, but anything else still can', () => {
  const p = pile({ recent: 25000 });
  assert.equal(p.flagP(0), 0);
  assert.ok(p.flagP(50) >= 1);
});

test('an account frozen over your own money opens again, and one with other cash stays frozen', () => {
  const p = pile({ inbox: [{ a: [['Bank', 'ans|out']] }], frozen: { amt: 9000, un: 0 } });
  p.ownFreeze();
  assert.equal(p.S.frozen, null);
  assert.equal(p.S.inbox[0].a, null);
  assert.equal(p.S.inbox.length, 2);
  p.S.frozen = { amt: 9000, un: 50 };
  p.ownFreeze();
  assert.equal(p.S.frozen.un, 50);
});
