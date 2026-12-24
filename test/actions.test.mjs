import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const files = [...(await read('index.html')).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const code = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await read(f)])));

// Every button calls A.<name>, and all the files share one A. A second A.<name> quietly replaces the first,
// so only the ones meant to change an earlier action belong here.
const MEANT = ['found', 'warm', 'plotsell', 'lvl'];

test('no file replaces another file’s button action by accident', () => {
  const at = {};
  for (const f of files) for (const m of code[f].matchAll(/(?<![\w.$])A\.(\w+) = (?!=)/g)) (at[m[1]] ??= []).push(f);
  const twice = Object.entries(at).filter(([k, l]) => l.length > 1 && !MEANT.includes(k)).map(([k, l]) => `${k}: ${l.join(', ')}`);
  assert.deepEqual(twice, []);
});

test('asking for work at the castle opens the hideout', () => {
  const button = code['crime.js'].match(/^SH\.castle = .*looking for work.*?','(\w+)'/m)[1];
  const [, body] = code['crime.js'].match(new RegExp(`^A\\.${button} = \\(\\) => \\{(.*)\\};?$`, 'm'));
  assert.match(body, /S\.hideout=1/);
});
