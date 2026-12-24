import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, cleanRules } from '../lib/game.mjs';
import { memoryStore } from '../dev/memory-store.mjs';

const T0 = 1_800_000_000_000;

async function two(rules = {}) {
  const play = makeGame(memoryStore()), ids = [];
  for (const name of ['Ann', 'Bob']) ids.push((await play({ op: 'addPerson', name }, T0)).id);
  const { game } = await play({ op: 'newGame', id: ids[0], rules }, T0), code = game.code;
  await play({ op: 'join', id: ids[1], code }, T0);
  await play({ op: 'start', id: ids[0], code }, T0);
  return { play, a: ids[0], b: ids[1], code };
}

test('a robbery, a fight or an offer reaches the other phone, with only simple facts in it', async () => {
  const { play, a, b, code } = await two();
  const { game } = await play({ op: 'send', id: a, code, to: b, k: 'offer', gift: 'abcdefgh12', x: { o: 5, n: '<b>Bank</b>|x', bad: { deep: 1 }, 'no key': 1, p: 2500 } }, T0);
  assert.deepEqual(game.gifts[0].x, { o: 5, n: ' b Bank /b x'.trim(), p: 2500 });
  assert.equal(game.gifts[0].k, 'offer');
  await assert.rejects(play({ op: 'send', id: a, code, to: b, k: 'NOT OK', x: {} }, T0), /nothing to send/);
});

test('everybody can see who is wanted, how strong they are and which land is taken', async () => {
  const { play, a, code } = await two();
  const r = await play({ op: 'sync', id: a, code, device: 'd', score: { name: 'Rex', worth: 1, day: 1, pow: 12, grd: 0.5, stars: 9, crm: 'Fraud', crd: 3, plots: [1, 'x', 4] } }, T0);
  const s = r.status[a].score;
  assert.deepEqual([s.pow, s.grd, s.stars, s.crm, s.plots], [12, 0.5, 5, 'Fraud', [1, 4]]);
});

test('the hard track turns on hard loans and hard property, and bad rules fall back to normal', () => {
  const r = cleanRules({ track: 'hard', land: 'unlimited', loans: 'normal', ends: 'once', after: 'end', power: 'pick', mafia: 0 });
  assert.deepEqual([r.land, r.loans, r.ends, r.after, r.power, r.mafia, r.gear], ['hard', 'hard', 'once', 'end', 'pick', 0, 1]);
  assert.deepEqual([cleanRules({ after: 'boom' }).after, cleanRules().track, cleanRules().biz], ['go', 'normal', 0]);
});

test('once a game is going, the leader can change the events but not the hard track', async () => {
  const { play, a, code } = await two();
  const { game } = await play({ op: 'rules', id: a, code, rules: { track: 'hard', busts: 0, alerts: 0 } }, T0);
  assert.deepEqual([game.rules.track, game.rules.busts, game.rules.alerts], ['normal', 0, 0]);
});
