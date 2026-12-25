import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const src = (await readFile(new URL('../public/dividend.js', import.meta.url), 'utf8')).replace("'use strict';", '');
// One company on its own. It's worth ten days of profit plus what's in it
const firm = (c, U = {}) => {
  const box = { S: { bank: 0, day: 1, cos: [{ id: 1, n: 'Test', t: 'Service', own: 100, inv: [], funds: 10000, dv: 0, ...c }] }, D: {}, A: { close() {} }, SH: {}, LIVE: {}, sent: [], mails: [], said: null,
    tx: (t, n) => { box.S.bank += n; }, coVal: (c) => 20000 + c.funds, isStk: () => false, clean: String, esc: String, usd: String, sheet: (...a) => { box.said = a; }, mail: (...a) => box.mails.push(a), pSend: (...a) => box.sent.push(a), ...U };
  box.S.co = box.S.cos[0];
  Object.assign(box, vm.runInNewContext(src + ';({ payDiv, autoDiv, dvFree, dvOf, canDiv, dvFix, sendDue })', box));
  return { box, c: box.S.co };
};

test('typing what you want or what the company pays comes to the same dividend', () => {
  for (const [how, amount] of [['me', 3000], ['co', 5000]]) {
    const { box, c } = firm({ own: 60, inv: [{ n: 'Nathan', p: 40 }] });
    Object.assign(box.D, { dvm: how, dva: amount });
    box.A.divgo();
    assert.deepEqual([box.S.bank, c.funds], [3000, 5000]);
  }
});

test('a company never pays out more than it has, or what belongs to its investors', () => {
  const { box, c } = firm();
  Object.assign(box.D, { dvm: 'co', dva: 10001 });
  box.A.divgo();
  assert.deepEqual([box.S.bank, c.funds], [0, 10000]);
  const firm2 = firm({ t: 'Investing', iv: { owe: 9000 } });
  assert.equal(firm2.box.dvFree(firm2.c), 1000);
  assert.equal(firm({ funds: -50 }).box.payDiv({ funds: -50, own: 100 }, 10), 0);
});

test('only whoever runs the company can pay one, and a voted out owner still gets a part', () => {
  for (const x of [{ out: 1, own: 40 }, { ceo: 1 }]) {
    const { box } = firm(x);
    Object.assign(box.D, { dvm: 'co', dva: 1000 });
    box.A.divgo();
    assert.equal(box.S.bank, 0);
  }
  const { box, c } = firm({ out: 1, own: 40, rep: { profit: 1000 } });
  box.autoDiv(c);
  assert.equal(box.S.bank, 240);
});

test('profit stays in unless you set a part to go out, and bad days pay nothing', () => {
  for (const [dv, profit, got] of [[0, 1000, 0], [50, 1000, 500], [100, 1000, 1000], [100, -1000, 0]]) {
    const { box, c } = firm({ dv, rep: { profit } });
    box.autoDiv(c);
    assert.equal(box.S.bank, got);
  }
});

test('paying the owners doesn’t look like losing value', () => {
  const { box, c } = firm({ own: 40, v0: 30000 });
  box.payDiv(c, 10000);
  assert.equal(c.v0, 20000);
});

test('older companies keep paying what they paid', () => {
  for (const [c, dv] of [[{ own: 100 }, 0], [{ own: 70 }, 60], [{ t: 'Corp', pay: 20 }, 20], [{ t: 'Corp', pay: 20, ceo: 1 }, 100]]) {
    const { box, c: x } = firm({ ...c, dv: undefined });
    box.dvFix(); box.dvFix();
    assert.deepEqual([x.dv, box.mails.length], [dv, 1]);
  }
});

test('another player gets their part once, from what already left the company', () => {
  const { box, c } = firm({ own: 90, inv: [{ n: 'Friend', p: 10, pid: 'x' }] });
  box.payDiv(c, 1000); box.sendDue(c); box.sendDue(c);
  assert.deepEqual([c.funds, box.sent.length, box.sent[0][3]], [9000, 1, 100]);
});
