import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const jobs = new Function(`${await read('data.js')}; return JOBS`)();
const shiftOf = new Function(`${(await read('staff.js')).match(/^const shiftOf = .*$/m)[0].replace(/, shift = .*/, ';')} return shiftOf`)();
const of = (name) => { const j = jobs.find((j) => j.n === name); return [0, ...j.path.map((_, i) => i + 1)].map((l) => shiftOf(j, l)); };

test('shifts follow the hours on the job cards', () => {
  assert.deepEqual(of('Coffee receptionist'), [135, 270, 270, 270, 270, 270]);
  assert.deepEqual(of('Police officer trainee'), [135, 270, 135, 135, 270, 270, 270, 270]);
  assert.deepEqual(of('Fireman trainee'), [135, 135, 135, 135]);
  for (const n of ['Nurse trainee', 'Field worker', 'Pilot trainee']) assert.ok(of(n).every((s) => s === 270), n);
});
