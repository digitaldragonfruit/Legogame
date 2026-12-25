import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const jobs = new Function(`${await read('data.js')}; return JOBS`)();
const shiftOf = new Function(`${(await read('staff.js')).match(/^const shiftOf = .*$/m)[0].replace(/, shift = .*/, ';')} return shiftOf`)();

// What Carson's job cards say about the first job: the whole day's pay, and half a day or all day. null = no pay on the card.
const CARDS = {
  'Police officer trainee': [100, 'half'], 'Fireman trainee': [50, 'half'], 'Nurse trainee': [null, 'all'], 'Amateur lawyer': [0, 'half'],
  'Coffee receptionist': [50, 'half'], 'Kitchen porter': [50, 'half'], 'Toy shop sign spinner': [100, 'half'], 'Mall toy worker': [50, 'half'],
  Receptionist: [100, 'half'], 'Food delivery': [150, 'half'], 'Bank teller': [100, 'half'], Realtor: [100, 'half'], 'Car salesman': [100, 'half'],
  'Newspaper editor': [150, 'half'], 'Construction apprentice': [100, 'half'], 'Field worker': [null, 'all'], 'Car repairman': [100, 'half'],
  'Taxi driver': [null, 'half'], 'Pilot trainee': [0, 'all'], 'Pet salesman': [150, 'half'], 'Amateur scientist': [0, 'half'], 'Safari guide': [1000, 'half'],
  'News photographer': [50, 'half'], Actor: [0, 'half'], Teacher: [100, 'half'], 'Hockey player': [0, 'half'], 'Skate park athlete': [0, 'half'],
};

test('every first job has the pay and hours on its card', () => {
  assert.deepEqual(jobs.filter((j) => !j.x).map((j) => j.n).sort(), Object.keys(CARDS).sort());
  for (const [name, [pay, hours]] of Object.entries(CARDS)) {
    const j = jobs.find((x) => x.n === name);
    if (pay !== null) assert.equal(j.pay, pay, name);
    assert.equal(shiftOf(j, 0), hours === 'half' ? 135 : 270, name);
  }
});

test('new jobs that aren’t on a card start at half a day too', () => {
  for (const j of jobs.filter((x) => x.x)) assert.equal(shiftOf(j, 0), 135, j.n);
});
