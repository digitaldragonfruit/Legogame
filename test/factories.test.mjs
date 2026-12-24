import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// The phone's lists are plain scripts, so run them together and look at what they made
const files = await Promise.all(['data.js', 'trade.js'].map((f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8')));
const { FIELDS, SMALL, BIG, SKILLS } = vm.runInNewContext(files.join('\n') + '\n;({FIELDS, SMALL, BIG, SKILLS: Object.keys(HOW)})', { document: {} });

test('every factory type has blueprints, upgrades and buyers', () => {
  for (const [k, f] of Object.entries(FIELDS)) {
    assert.ok(SKILLS.includes(f.sk), k + ' needs a real skill');
    for (const t of [...f.civT, ...f.bigT]) assert.ok(t.length === 3 && t[1] > 0 && t[2], k + ': ' + t[0]);
    const names = [...f.civT, ...f.bigT].map((t) => t[0]);
    assert.equal(new Set(names).size, names.length, k + ' has two blueprints with one name');
    assert.equal(Object.keys(f.br).length, 5, k);
    for (const [b, l] of Object.entries(f.br)) assert.equal(l.length, 4, k + ': ' + b);
    assert.equal(f.buy.length, 6, k);
    for (const x of ['n', 'one', 'w', 'civ', 'big', 'shop', 'm', 'mf', 'comp', 'show', 'hard', 'risk']) assert.ok(f[x], k + ' is missing ' + x);
  }
});

test('questions for one type of factory name a type that exists', () => {
  for (const q of [...SMALL.Manufacturing, ...BIG.Manufacturing]) if (q[2]) assert.ok(FIELDS[q[2]], q[0]);
});
