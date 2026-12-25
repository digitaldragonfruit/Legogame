import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const [data, luck] = await Promise.all(['data.js', 'luck.js'].map((f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8')));
const part = luck.slice(luck.indexOf('const foodP = '), luck.indexOf('function perkMorning'));
const on = (track, mode, day) => vm.runInNewContext(data + ';const M = () => MODES[S.mode], rule = () => S.track;' + part + ";({ coffee: foodP('Coffee'), pay: payNow(100) })", { document: {}, S: { track, mode, day, born: 1 } });

test('hard track: half pay and double food prices, both only for your first 10 days', () => {
  assert.deepEqual({ ...on('hard', 'nightmare', 10) }, { coffee: 200, pay: 50 });
  assert.deepEqual({ ...on('hard', 'nightmare', 11) }, { coffee: 100, pay: 100 });
  assert.deepEqual({ ...on('normal', 'nightmare', 5) }, { coffee: 100, pay: 100 });
});
