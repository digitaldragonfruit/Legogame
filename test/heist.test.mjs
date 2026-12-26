import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/crime.js', import.meta.url), 'utf8');
const rex = () => ({ r: 'Driver', n: 'Rex', loy: 4, cut: 15 }), ivy = () => ({ r: 'Hacker', n: 'Ivy', loy: 8, cut: 20 });
const game = () => vm.runInNewContext(`const V={},SH={},A={},D={},U={app:null,sheet:null},S={day:3,at:'gun',heist:null,runc:null,veh:[],gear:[],rob:{}};
const sheet=(...a)=>{U.sheet=a},open2=id=>{U.app=id;U.sheet=null};\n${file}
;({ S, U, A })`);
const plan = (g, k, b, crew = []) => { g.S.at = b; g.A.crime(k); if (crew.length) { g.S.runc.crew.push(...crew); g.S.heist = g.S.runc; } };

test('you can drop one crew member, and they stay gone after leaving, even when the game was reloaded', () => {
  const g = game();
  plan(g, 'store', 'gun', [rex(), ivy()]);
  g.S.runc = structuredClone(g.S.runc);
  g.A.uncrew('0', 'Rex');
  g.A.uncrew('0', 'Rex');
  g.A.leave('');
  assert.deepEqual(g.S.heist.crew.map((m) => m.n), ['Ivy']);
});

test('you can leave without keeping the plan', () => {
  const g = game();
  plan(g, 'store', 'gun', [rex()]);
  g.A.calloff();
  assert.equal(g.U.sheet[0], 'calloff');
  assert.ok(g.S.heist);
  g.A.dropplan();
  assert.equal(g.S.heist, null);
  assert.equal(g.S.runc, null);
  assert.equal(g.U.app, 'map');
});

test('dropping the bank plan leaves a plan somewhere else alone', () => {
  const g = game();
  plan(g, 'store', 'gun', [rex()]);
  g.A.leave('');
  plan(g, 'bank', 'bank');
  g.A.calloff();
  assert.equal(g.S.heist.b, 'gun');
});

test('a plan can’t be dropped once the crime has started', () => {
  const g = game();
  plan(g, 'store', 'gun', [rex()]);
  g.S.runc.s = 2;
  g.A.dropplan();
  g.A.uncrew('0', 'Rex');
  assert.equal(g.S.runc.crew.length, 1);
});

test('dropping the plan doesn’t undo a bad roll at the bank the same day', () => {
  const g = game();
  plan(g, 'bank', 'bank');
  Object.assign(g.S.runc, { prep: { case: -1 }, tip: 1 });
  g.A.dropplan();
  plan(g, 'bank', 'bank');
  assert.equal(g.S.runc.prep.case, -1);
  assert.equal(g.S.runc.tip, 1);
  g.A.dropplan();
  g.S.day++;
  plan(g, 'bank', 'bank');
  assert.equal(g.S.runc.prep.case, undefined);
});
