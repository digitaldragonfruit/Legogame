import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getStore } from '@netlify/blobs';
import { BlobsServer } from '@netlify/blobs/server';
import { makeGame } from '../lib/game.mjs';
import { memoryStore } from '../dev/memory-store.mjs';

const T0 = 1_800_000_000_000, MIN = 60_000;
const score = (more = {}) => ({ name: 'Rex', worth: 100, power: 0, danger: 1, serum: 0, day: 1, land: [], ...more });

async function party(store = memoryStore(), names = ['Ann', 'Bob']) {
  const play = makeGame(store), ids = [];
  for (const name of names) ids.push((await play({ op: 'addPerson', name }, T0)).id);
  const { game } = await play({ op: 'newGame', id: ids[0] }, T0), code = game.code;
  for (const id of ids.slice(1)) await play({ op: 'join', id, code }, T0);
  await play({ op: 'start', id: ids[0], code }, T0);
  const here = async (t, more) => { for (const id of ids) await play({ op: 'sync', id, code, device: 'd' + id, score: score(more) }, t); };
  const look = (t, id = ids[0]) => play({ op: 'sync', id, code, device: 'd' + id, score: score() }, t);
  await here(T0);
  return { play, ids, code, here, look };
}

test('the clock starts when everybody has a minifigure, and night comes after 6 minutes', async () => {
  const { here, look } = await party();
  let g = (await look(T0 + 1000)).game;
  assert.equal(g.run, 1);
  for (let m = 1; m <= 5; m++) await here(T0 + m * MIN);
  assert.equal((await look(T0 + 5.9 * MIN)).game.night, 0);
  g = (await look(T0 + 6.1 * MIN)).game;
  assert.deepEqual([g.day, g.night], [1, 1]);
});

test('time stands still while nobody is playing', async () => {
  const { look } = await party();
  const g = (await look(T0 + 600 * MIN)).game;
  assert.deepEqual([g.day, g.night], [1, 0]);
  assert.ok(g.end - (T0 + 600 * MIN) > 5 * MIN);
});

test('skipping needs everybody, and a late tap doesn’t skip twice', async () => {
  const { play, ids: [a, b], code } = await party();
  let r = await play({ op: 'vote', id: a, code, at: '1d' }, T0 + 1000);
  assert.equal(r.game.night, 0);
  assert.deepEqual(r.waiting, [b]);
  r = await play({ op: 'vote', id: b, code, at: '1d' }, T0 + 2000);
  assert.equal(r.game.night, 1);
  r = await play({ op: 'vote', id: a, code, at: '1d' }, T0 + 3000);
  assert.deepEqual([r.game.day, r.game.night, r.game.votes], [1, 1, {}]);
});

test('somebody in jail doesn’t hold up the vote', async () => {
  const { play, ids: [a, b], code } = await party();
  await play({ op: 'sync', id: b, code, device: 'd' + b, score: score({ out: 1 }) }, T0 + 500);
  assert.equal((await play({ op: 'vote', id: a, code, at: '1d' }, T0 + 1000)).game.night, 1);
});

test('nobody can be in two games', async () => {
  const { play, ids: [a] } = await party();
  await assert.rejects(play({ op: 'newGame', id: a }, T0), /already in a game/);
});

test('only the leader picks the rules, and starting cash is fixed once it begins', async () => {
  const { play, ids: [a, b], code } = await party();
  await assert.rejects(play({ op: 'rules', id: b, code, rules: { mode: 'hard' } }, T0), /leader/);
  const g = (await play({ op: 'rules', id: a, code, rules: { mode: 'hard', cash: 10000 } }, T0)).game;
  assert.deepEqual([g.rules.mode, g.rules.cash], ['hard', 300]);
});

test('money you send arrives once', async () => {
  const { play, ids: [a, b], code, look } = await party();
  await play({ op: 'send', id: a, code, to: b, amt: 500, say: '<b>hi</b>', gift: 'abcdefgh12' }, T0);
  await play({ op: 'send', id: a, code, to: b, amt: 500, say: 'hi', gift: 'abcdefgh12' }, T0);
  const { game } = await look(T0 + 100, b);
  assert.equal(game.gifts.length, 1);
  assert.ok(!game.gifts[0].say.includes('<'));
  assert.equal((await play({ op: 'got', id: b, code, gifts: ['abcdefgh12'] }, T0)).game.gifts.length, 0);
});

test('a player can move to another device, and the old one stops', async () => {
  const { play, ids: [a], code } = await party();
  await play({ op: 'sync', id: a, code, device: 'd' + a, score: score(), save: { S: { bank: 7 } } }, T0);
  assert.equal((await play({ op: 'open', id: a, code, device: 'new' }, T0)).save.S.bank, 7);
  assert.equal((await play({ op: 'sync', id: a, code, device: 'd' + a, score: score(), save: { S: { bank: 1 } } }, T0)).moved, 1);
  assert.equal((await play({ op: 'open', id: a, code, device: 'new' }, T0)).save.S.bank, 7);
});

test('the last one out deletes the game, and a new leader takes over before that', async () => {
  const { play, ids: [a, b], code, look } = await party();
  await play({ op: 'leave', id: a, code }, T0);
  assert.equal((await look(T0, b)).game.leader, b);
  await play({ op: 'leave', id: b, code }, T0);
  await assert.rejects(play({ op: 'join', id: a, code }, T0), /no game/);
});

test('a restart goes back to day 1 with the same party and rules, and old saves don’t count', async () => {
  const { play, ids: [a, b], code, here } = await party();
  await play({ op: 'rules', id: a, code, rules: { mode: 'hard' } }, T0);
  for (const id of [a, b]) await play({ op: 'vote', id, code, at: '1d' }, T0 + 1000);
  await here(T0 + 2000);
  await assert.rejects(play({ op: 'restart', id: b, code }, T0 + 3000), /leader/);
  let r = await play({ op: 'restart', id: a, code }, T0 + 3000);
  assert.deepEqual([r.game.day, r.game.night, r.game.round, r.game.hold, r.game.rules.mode, r.game.players.length], [1, 0, 1, 1, 'hard', 2]);
  assert.equal((await play({ op: 'restart', id: a, code }, T0 + 3100)).game.round, 1); // the same tap, sent twice

  // A phone that hasn't heard yet can't put its old life, news or votes into the new game.
  r = await play({ op: 'sync', id: b, code, device: 'd' + b, score: score(), save: { S: { bank: 9 } }, news: [{ t: 'Old', d: 1 }] }, T0 + 3200);
  assert.deepEqual([r.game.round, r.game.news.length, r.game.run, r.status[b].score], [1, 0, 0, undefined]);
  assert.equal((await play({ op: 'open', id: b, code, device: 'd' + b }, T0 + 3300)).save, null);
  assert.deepEqual((await play({ op: 'vote', id: b, code, at: '1d' }, T0 + 3300)).game.votes, {});

  for (const id of [a, b]) await play({ op: 'sync', id, code, round: 1, device: 'd' + id, score: score() }, T0 + 4000);
  r = await play({ op: 'sync', id: a, code, round: 1, device: 'd' + a, score: score() }, T0 + 5000);
  assert.deepEqual([r.game.run, r.game.end], [1, T0 + 4000 + 6 * MIN]);
});

test('works with the real Netlify Blobs client, even when phones write at the same moment', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'blobs-')), server = new BlobsServer({ directory, token: 'x' });
  const { port } = await server.start(), url = `http://localhost:${port}`;
  try {
    const store = getStore({ name: 'lego', siteID: 'site', token: 'x', edgeURL: url, uncachedEdgeURL: url, consistency: 'strong' });
    const { play, ids, code } = await party(store, ['Ann', 'Bob', 'Cat', 'Dan']);
    await Promise.all(ids.map((id, i) => play({ op: 'send', id, code, to: ids[(i + 1) % 4], amt: 50, say: 'x' }, T0)));
    const r = await play({ op: 'sync', id: ids[0], code, device: 'd' + ids[0], score: score() }, T0);
    assert.equal(r.game.players.length, 4);
    assert.ok(r.game.gifts.length >= 1);
    for (const id of ids) await play({ op: 'leave', id, code }, T0);
  } finally { await server.stop(); await rm(directory, { recursive: true, force: true }); }
});

test('taking your time moves the clock when you play alone, never all the way and never in a party', async () => {
  const solo = await party(memoryStore(), ['Ann']), id = solo.ids[0], code = solo.code;
  const left = async (secs, t) => { const { game: g } = await solo.play({ op: 'pass', id, code, secs }, t); return (g.end - t) / 1000; };
  const before = ((await solo.look(T0 + 1000)).game.end - T0 - 1000) / 1000;
  assert.equal(await left(120, T0 + 1000), before - 120);
  assert.equal(await left(180, T0 + 1000), before - 300);
  assert.equal(await left(180, T0 + 1000), 20);
  assert.equal(await left(180, T0 + 11_000), 10);
  assert.equal(await left(-60, T0 + 11_000), 10);
  // Sent again after the internet came back: it counts once, and not on another day.
  const fresh = await party(memoryStore(), ['Ann']), me = { op: 'pass', id: fresh.ids[0], code: fresh.code, secs: 60, pass: 'abcdef12' };
  const once = (await fresh.play({ ...me, at: '1d' }, T0 + 1000)).game.end;
  assert.equal((await fresh.look(T0 + 1000)).game.end, once);
  assert.equal((await fresh.play({ ...me, at: '1d' }, T0 + 1000)).game.end, once);
  assert.equal((await fresh.play({ ...me, at: '1n', pass: 'abcdef13' }, T0 + 1000)).game.end, once);
  assert.equal((await fresh.play({ ...me, at: '1d', pass: 'abcdef14' }, T0 + 1000)).game.end, once - 60_000);
  const two = await party(), end = (await two.look(T0 + 1000)).game.end;
  assert.equal((await two.play({ op: 'pass', id: two.ids[0], code: two.code, secs: 120 }, T0 + 1000)).game.end, end);
});
