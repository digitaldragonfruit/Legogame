import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const cars = (await read('duty.js')).match(/^const CARS = .*$/m)[0];
const run = (jobs = '') => vm.runInNewContext(`const SH={},A={},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),S={skills:{Debate:2}};${cars}\n${jobs}`, {});
const sell = await read('sell.js');
const at = run(sell.replace("'use strict';", '') + '\n;({ BUYERS, CUSTQ, KNOW, WARES, SELLT, CARS, n: (k, debate, ok, x) => { S.skills.Debate = debate; return sellN3({ k, ok }, x); } })');

test('every shared question has an answer for every kind of customer', () => {
  for (const a of at.CUSTQ) for (const k of ['q', 'bad', ...Object.keys(at.BUYERS)]) assert.ok(a[k], `${a.q} has no ${k}`);
});

test('every question about what you sell has 3 answers, and everything sold has a price for each Debate level', () => {
  for (const l of Object.values(at.KNOW)) for (const q of l) assert.equal(q.length, 4, q[0]);
  for (const [k, l] of Object.entries(at.WARES)) assert.equal(l.length, k === 'car' ? at.CARS.length : at.SELLT.length, k);
});

test('two good answers keep the rolls on the car salesman card', () => {
  for (const [debate, rolls] of [[2, 3], [4, 3], [5, 4], [8, 4], [11, 5], [16, 6]]) assert.equal(at.n('car', debate, 2), rolls, `Debate ${debate}`);
});

test('better answers and more Debate never hurt, and there is always a chance', () => {
  for (const k of ['car', 'pet', 'tech', 'dm']) for (let d = k === 'car' ? 2 : 0; d <= 16; d++) for (let ok = 0; ok <= 3; ok++) {
    const n = at.n(k, d, ok);
    assert.ok(n >= 1 && n <= 6);
    if (ok) assert.ok(n >= at.n(k, d, ok - 1));
    if (d > 2) assert.ok(n >= at.n(k, d - 1, ok));
  }
});
