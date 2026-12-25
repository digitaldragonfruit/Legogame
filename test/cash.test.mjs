import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/cash.js', import.meta.url), 'utf8');
const pile = (start) => vm.runInNewContext(`const LIVE={},SH={},A={},U={},D={},SEES=/x/,usd=n=>'$'+n,sheet=(...a)=>{U.sheet=a};\n${file}
;({ S, A, D, U, cash, spendCash, coolCash, seizeHot })`, { S: { cashOut: 0, hot: 0, dirty: 0, hotDays: 0, jail: 0, ...start } });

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
