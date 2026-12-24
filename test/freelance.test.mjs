import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const files = await Promise.all(['data.js', 'trade.js'].map((f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8')));
const { SERV, JOBS } = vm.runInNewContext(files.join('\n') + '\n;({SERV, JOBS})', { document: {} });

test('freelance work asks for experience in jobs and promotions that exist', () => {
  for (const [k, v] of Object.entries(SERV)) for (const [name, level] of v.job ?? []) {
    const job = JOBS.find((j) => j.n === name);
    assert.ok(job, k + ' needs a job that does not exist: ' + name);
    assert.ok(level >= 0 && level <= job.path.length, k + ' needs a promotion that does not exist');
  }
});

test('somebody new with no skills and no job can still find freelance work', () => {
  assert.ok(Object.values(SERV).some((v) => !v.job && v.sk && !Object.keys(v.sk).length));
});

test('a helper always brings in more than they cost', () => {
  for (const [k, v] of Object.entries(SERV)) assert.ok((v.fair - v.mat) * v.cap > v.pay, k);
});
