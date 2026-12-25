// The shared part of a game: who is playing, the rules, the clock, skip votes and what happens to the city.
// Each player's own life (money, job, companies) is kept in their own save.
//
// Keys in the store:
//   people          every account and which game it is in
//   g/CODE          the game everyone shares
//   p/CODE/PLAYER   when a player was last here, and their score
//   s/CODE/PLAYER   a player's save
//   h/CODE/PLAYER/N copies of a solo game: 0 to 4 are the last mornings, u is the life a wrong tap just ended

const DAY = 360_000, NIGHT = 180_000;
const AWAY = 120_000;       // nobody has been here for this long: the clock stood still
const WAIT = 300_000;       // a skip vote doesn't wait for somebody who has been gone this long
const MAX_SAVE = 2_500_000;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const COPIES = 5;           // how many mornings a solo game keeps

// Everybody can go back to a morning once per game. After that, or for a glitch, it takes a code. dev/rescue.mjs works it out from the request number.
// The round is in it, and going back starts a new round, so a code works once.
export function rescueCode(code, day, round) {
  let h = 2166136261;
  for (const c of `lego-${code}-${day}-${round}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return Array.from({ length: 6 }, () => { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; return LETTERS[(h >>> 8) % LETTERS.length]; }).join('');
}

export class Oops extends Error {}
const oops = (message) => { throw new Oops(message); };

const text = (v, max) => String(v ?? '').replace(/[<>|~\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const number = (v, min, max, or) => Number.isFinite(+v) && v !== '' && v !== null ? Math.min(max, Math.max(min, +v)) : or;
const oneOf = (v, list, or) => list.includes(v) ? v : or;
const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const isId = (v) => /^[a-z0-9]{6,14}$/.test(v);
// What one phone tells another: a few short words and numbers, nothing nested.
const note = (x) => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).slice(0, 14)
  .filter(([k, v]) => /^\w{1,12}$/.test(k) && (typeof v === 'string' || Number.isFinite(v)))
  .map(([k, v]) => [k, typeof v === 'string' ? text(v, 80) : v]));
const isCode = (v) => /^[A-Z]{4}$/.test(v);

export function cleanRules(r = {}) {
  const hard = r.track === 'hard';
  return {
    mode: oneOf(r.mode, ['easy', 'normal', 'hard', 'nightmare'], 'normal'),
    goal: oneOf(r.goal, ['rich', 'tycoon', 'kingpin', 'hero', 'villain', 'family', 'mayor', 'free'], 'rich'),
    days: Math.round(number(r.days, 5, 1000, 50)),
    cash: Math.round(number(r.cash, 0, 1_000_000, 300) / 50) * 50,
    points: Math.round(number(r.points, 0, 100, 10)),
    vote: oneOf(+r.vote, [10, 20, 30, 60], 60),
    share: r.share === 0 ? 0 : 1,
    track: hard ? 'hard' : 'normal',
    loans: hard ? 'hard' : oneOf(r.loans, ['normal', 'hard'], 'normal'),
    land: hard ? 'hard' : oneOf(r.land, ['normal', 'hard', 'unlimited'], 'normal'),
    events: oneOf(r.events, ['off', 'fewer', 'normal', 'more'], 'normal'),
    ends: oneOf(r.ends, ['off', 'rare', 'normal', 'common', 'once'], 'normal'),
    after: oneOf(r.after, ['go', 'end'], 'go'),
    busts: r.busts === 0 ? 0 : 1,
    alerts: r.alerts === 0 ? 0 : 1,
    mafia: r.mafia === 0 ? 0 : 1,
    gear: r.gear === 0 ? 0 : 1,
    biz: r.biz === 1 ? 1 : 0,
    heroes: r.heroes === 0 ? 0 : 1,
    power: oneOf(r.power, ['none', 'random', 'c', 'pick'], 'none'),
    stark: oneOf(r.stark, ['before', 'after'], 'before'),
  };
}

export function makeGame(store) {
  const read = async (key) => {
    const r = await store.getWithMetadata(key, { type: 'json' });
    return r ? { data: r.data, etag: r.etag } : { data: null, etag: null };
  };

  // Reads, changes and writes one entry. If somebody else wrote in between, it starts over with theirs.
  const change = async (key, empty, fn) => {
    for (let i = 0; i < 12; i++) {
      const { data, etag } = await read(key);
      const next = data ?? structuredClone(empty);
      if (next === null) oops('That game is gone.');
      const out = await fn(next);
      if (out === false) return next;
      const { modified } = await store.setJSON(key, next, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
      if (modified) return next;
      await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
    }
    return oops('The city is busy. Try again.');
  };

  const people = (fn) => change('people', { list: [] }, fn);
  const personOf = (list, id) => list.find((p) => p.id === id) ?? oops('That name is gone.');
  // A game that was restarted counts one round up. Scores and saves from an earlier round don't count anymore.
  const roundOf = (x) => x?.round || 0;
  const statusOf = async (g) => Object.fromEntries((await Promise.all(
    g.players.map(async (p) => [p.id, (await read(`p/${g.code}/${p.id}`)).data]),
  )).filter(([, s]) => s).map(([id, s]) => [id, roundOf(s) === roundOf(g) ? s : { ...s, score: undefined }]));

  /* the clock */
  const length = (g) => (g.night ? NIGHT : DAY);
  const lastHere = (st) => Math.max(0, ...Object.values(st).map((s) => s.seen || 0));

  // Moves the clock on. Returns true if the game changed.
  function tick(g, st, now) {
    if (g.stage !== 'play') return false;
    let changed = false;
    if (g.hold && g.players.every((p) => st[p.id]?.score)) { g.hold = 0; g.run = 1; g.end = now + g.left; changed = true; }
    if (!g.run) return changed;
    const last = lastHere(st);
    if (last && now - last > AWAY && g.end > last) { g.end += now - last; changed = true; }
    if (!g.night && now >= g.end) { g.night = 1; g.votes = {}; g.end = now + NIGHT; changed = true; }
    return changed;
  }

  function turn(g, st, now) {
    g.votes = {};
    if (g.night) g.undo = null; // a wrong tap can be undone until the next morning
    if (g.night) {
      const all = Object.values(st).map((s) => s.score || {});
      const top = (k) => Math.max(0, ...all.map((s) => +s[k] || 0));
      g.night = 0;
      g.day += 1;
      // How powerful and how dangerous things were. Every phone uses this to work out the same events.
      g.past[g.day] = [top('power'), top('danger'), top('serum')];
    } else g.night = 1;
    g.end = now + length(g);
    g.left = length(g);
    g.run = 1;
  }

  const voters = (g, st, now) => {
    const here = g.players.filter((p) => now - (st[p.id]?.seen || 0) < WAIT);
    const free = here.filter((p) => !st[p.id]?.score?.out);
    return free.length ? free : here;
  };

  const view = (g, st, now, extra = {}) => ({ now, game: g, status: st, waiting: g.stage === 'play' ? voters(g, st, now).filter((p) => !g.votes[p.id]).map((p) => p.id) : [], ...extra });

  // Everything about a game that starts over on day 1.
  const dayOne = () => ({
    seed: Math.floor(Math.random() * 2 ** 31), day: 1, night: 0, run: 0, end: 0, left: DAY, hold: 1, votes: {},
    past: [], news: [], prices: null, doom: null, won: null, gifts: [], undid: 0, rwd: 0,
  });

  /* copies of a solo game */
  const slot = (code, id, n) => `h/${code}/${id}/${n}`;
  const slots = (code, id) => [...Array(COPIES).keys(), 'u'].map((n) => slot(code, id, n));
  const alone = (g) => g.stage === 'play' && g.players.length === 1;
  const copyOf = (g, save, now) => ({ t: now, save, g: { ...g, left: g.run ? Math.max(0, g.end - now) : g.left } });
  // Puts the city back the way it was in a copy. It's a new round, so anything a phone still sends from before doesn't count.
  const putBack = (g, old) => {
    const { code, leader, players, gifts } = g, round = roundOf(g) + 1, rwd = g.rwd || old.rwd ? 1 : 0; // a used rewind stays used
    for (const k of Object.keys(g)) delete g[k];
    Object.assign(g, structuredClone(old), { code, leader, players, gifts, round, rwd, run: 0, hold: 1, votes: {}, undo: null });
  };
  const goBack = async (q, now, find, after) => {
    if (!isCode(q.code)) oops('That code doesn’t look right.');
    const g0 = (await read('g/' + q.code)).data ?? oops('That game is over.');
    mine(g0, q.id);
    if (!alone(g0)) oops('Only a game you play alone can go back.');
    if (roundOf(g0) !== (q.round || 0)) oops('Your phone was behind. Try again.');
    const copy = await find(g0);
    // Going back doesn't give back a second chance that was already used in this game.
    const revd = copy.g.seed === g0.seed && (q.revd || (await read(`s/${q.code}/${q.id}`)).data?.S?.revd) || copy.save.S.revd ? 1 : 0;
    const save = { ...copy.save, t: now, S: { ...copy.save.S, revd, round: roundOf(g0) + 1 } };
    const g = await change('g/' + q.code, null, (g) => { if (roundOf(g) !== roundOf(g0)) oops('Your phone was behind. Try again.'); putBack(g, copy.g); after?.(g); });
    await store.setJSON(`s/${q.code}/${q.id}`, save);
    return view(g, await statusOf(g), now, { save });
  };

  const morningOf = async (q, g, day) => {
    const c = (await read(slot(q.code, q.id, day % COPIES))).data;
    return c && c.g.day === day && c.g.seed === g.seed && day <= g.day ? c : oops('There’s no copy of that morning anymore.');
  };

  const mine = (g, id) => g.players.some((p) => p.id === id) || oops('You’re not in that game anymore.');
  const leads = (g, id) => g.leader === id || oops('Only the party leader can do that.');

  // Every change to a game goes through here, so the clock is always right first.
  const act = async ({ code, id, round }, now, fn) => {
    if (!isCode(code)) oops('That code doesn’t look right.');
    const g0 = (await read('g/' + code)).data ?? oops('There’s no game with that code.');
    const st = await statusOf(g0);
    const g = await change('g/' + code, null, (g) => { mine(g, id); if (roundOf(g) !== (round || 0)) return false; const t = tick(g, st, now); return fn(g, st) === false && !t ? false : true; });
    return view(g, st, now);
  };

  async function leave(id, code) {
    await people((d) => { const p = d.list.find((p) => p.id === id); if (!p || p.game !== code) return false; p.game = null; });
    const g = (await read('g/' + code)).data;
    if (!g) return;
    if (g.players.length <= 1) {
      await Promise.all(['g/' + code, `p/${code}/${id}`, `s/${code}/${id}`, ...slots(code, id)].map((k) => store.delete(k)));
      return;
    }
    await change('g/' + code, null, (g) => {
      g.players = g.players.filter((p) => p.id !== id);
      delete g.votes[id];
      if (g.leader === id) g.leader = g.players[0]?.id;
    });
    await Promise.all([`p/${code}/${id}`, `s/${code}/${id}`].map((k) => store.delete(k)));
  }

  const enter = async (id, code) => people((d) => {
    const p = personOf(d.list, id);
    if (p.game && p.game !== code) oops(`${p.name} is already in a game. Leave that one first.`);
    p.game = code;
  });

  const ops = {
    async people() { return { people: (await read('people')).data?.list ?? [] }; },

    async addPerson({ name }) {
      name = text(name, 22);
      if (!name) oops('Type a name first.');
      const id = newId();
      const d = await people((d) => {
        if (d.list.some((p) => p.name.toLowerCase() === name.toLowerCase())) oops('Somebody already has that name. Tap it in the list, or pick another one.');
        if (d.list.length >= 200) oops('There are too many names already.');
        d.list.push({ id, name, game: null });
      });
      return { people: d.list, id };
    },

    async removePerson({ id }) {
      const d = await people((d) => {
        if (personOf(d.list, id).game) oops('Leave the game first.');
        d.list = d.list.filter((p) => p.id !== id);
      });
      return { people: d.list };
    },

    async newGame({ id, rules }, now) {
      const p = personOf((await read('people')).data?.list ?? [], id);
      if (p.game) oops(`${p.name} is already in a game. Leave that one first.`);
      const g = {
        code: '', leader: id, players: [{ id, name: p.name }], rules: cleanRules(rules), stage: 'lobby', made: now, round: 0, ...dayOne(),
      };
      for (let i = 0; i < 20; i++) {
        g.code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
        if ((await store.setJSON('g/' + g.code, g, { onlyIfNew: true })).modified) {
          try { await enter(id, g.code); } catch (e) { await store.delete('g/' + g.code); throw e; }
          return view(g, {}, now);
        }
      }
      return oops('Couldn’t start a game. Try again.');
    },

    async join({ id, code }, now) {
      code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!isCode(code)) oops('A party code is four letters.');
      const g0 = (await read('g/' + code)).data ?? oops('There’s no game with that code.');
      if (g0.players.length >= 8 && !g0.players.some((p) => p.id === id)) oops('That party is full.');
      const p = personOf((await read('people')).data?.list ?? [], id);
      await enter(id, code);
      const g = await change('g/' + code, null, (g) => {
        if (g.players.some((x) => x.id === id)) return false;
        g.players.push({ id, name: p.name });
      });
      return view(g, await statusOf(g), now);
    },

    // Opens a player on this device. Any other device showing them stops.
    async open({ id, code, device }, now) {
      const g = (await read('g/' + code)).data;
      if (!g || !g.players.some((p) => p.id === id)) {
        await people((d) => { const p = d.list.find((p) => p.id === id); if (!p?.game) return false; p.game = null; });
        oops('That game is over.');
      }
      await change(`p/${code}/${id}`, {}, (s) => { s.device = text(device, 40); });
      return view(g, await statusOf(g), now, { save: (await read(`s/${code}/${id}`)).data });
    },

    rules: (q, now) => act(q, now, (g) => {
      leads(g, q.id);
      const r = cleanRules({ ...g.rules, ...q.rules });
      // Once the game is going, only these can still change.
      g.rules = g.stage === 'lobby' ? r : { ...g.rules, mode: r.mode, events: r.events, ends: r.ends, share: r.share, loans: r.loans, land: r.land, after: r.after, busts: r.busts, alerts: r.alerts, mafia: r.mafia, gear: r.gear };
    }),

    start: (q, now) => act(q, now, (g) => { leads(g, q.id); if (g.stage !== 'lobby') return false; g.stage = 'play'; }),

    // Back to day 1 with the same party and rules. Every phone sees the new round and begins its player's life again.
    restart: (q, now) => act(q, now, (g) => {
      leads(g, q.id);
      if (g.stage !== 'play') return false;
      Object.assign(g, dayOne(), { round: roundOf(g) + 1, rules: cleanRules(g.rules) });
    }),

    // Keeps the life that a tap is about to end for good, so the tap can be undone. Once a day, so it's no way to roll again.
    keep: async (q, now) => {
      if (!isCode(q.code)) oops('That code doesn’t look right.');
      const g = (await read('g/' + q.code)).data ?? oops('That game is over.');
      mine(g, q.id);
      if (!alone(g) || roundOf(g) !== (q.round || 0) || g.undid === g.day || !q.save?.S) return view(g, await statusOf(g), now);
      if (JSON.stringify(q.save).length > MAX_SAVE) oops('This save is too big.');
      await store.setJSON(slot(q.code, q.id, 'u'), copyOf(g, q.save, now));
      return act(q, now, (g) => { g.undo = { why: oneOf(q.why, ['heir', 'life', 'restart'], 'life') }; });
    },
    undo: (q, now) => goBack(q, now, async (g) => (g.undo && (await read(slot(q.code, q.id, 'u'))).data) || oops('It’s too late to undo that.'), (g) => { g.undid = g.day; }),

    // The mornings this game can go back to.
    copies: async (q, now) => {
      if (!isCode(q.code)) oops('That code doesn’t look right.');
      const g = (await read('g/' + q.code)).data ?? oops('That game is over.');
      mine(g, q.id);
      const all = alone(g) ? await Promise.all([...Array(COPIES).keys()].map(async (n) => (await read(slot(q.code, q.id, n))).data)) : [];
      return view(g, await statusOf(g), now, { days: all.filter((c) => c && c.g.seed === g.seed && c.g.day <= g.day).map((c) => c.g.day).sort((a, b) => b - a) });
    },
    rescue: (q, now) => goBack(q, now, async (g) => {
      const day = number(q.day, 1, 1e6, 0);
      if (String(q.pass || '').toUpperCase().replace(/[^A-Z]/g, '') !== rescueCode(q.code, day, roundOf(g))) oops('That code isn’t right.');
      return morningOf(q, g, day);
    }),
    // The same without a code, for any reason, once per game.
    rewind: (q, now) => goBack(q, now, async (g) => g.rwd ? oops('You already used your one rewind in this game.') : morningOf(q, g, number(q.day, 1, 1e6, 0)), (g) => { g.rwd = 1; }),

    // The regular check-in: saves this player and hands back what everyone shares.
    async sync(q, now) {
      const { id, code, device } = q, round = q.round || 0;
      if (!isCode(code) || !isId(id)) oops('That game is gone.');
      const g = (await read('g/' + code)).data ?? oops('That game is over.');
      mine(g, id);
      const st = await statusOf(g);
      const before = st[id] ?? {};
      if (before.device && before.device !== device) return view(g, st, now, { moved: 1 });
      // This phone hasn't heard about the restart yet, so what it sends belongs to the old game.
      if (round !== roundOf(g)) return view(g, st, now);
      const s = { device, seen: q.gone ? before.seen || now : now, score: before.score, round, snap: before.snap };
      if (q.score) {
        const c = q.score;
        s.score = {
          name: text(c.name, 40), worth: number(c.worth, -1e15, 1e15, 0), job: text(c.job, 60), note: text(c.note, 80), jobId: number(c.jobId, -1, 999, -1),
          power: number(c.power, 0, 1, 0), danger: number(c.danger, 0, 10, 0), serum: number(c.serum, 0, 2, 0), out: c.out ? 1 : 0, day: number(c.day, 0, 1e6, 0),
          land: (Array.isArray(c.land) ? c.land : []).slice(0, 80).map(Number).filter(Number.isInteger),
          pow: number(c.pow, 0, 200, 3), grd: number(c.grd, 0, 1, 0), stars: number(c.stars, 0, 5, 0), crm: text(c.crm, 40), crd: number(c.crd, 0, 1e6, 0),
          plots: (Array.isArray(c.plots) ? c.plots : []).slice(0, 20).map(Number).filter(Number.isInteger),
        };
      }
      // The clock uses when people were here before this check-in, so a break doesn't cost the party time.
      const old = structuredClone(st);
      if (s.score && old[id]) old[id].score = s.score; else if (s.score) old[id] = { seen: now, score: s.score };
      st[id] = s;
      if (q.save && JSON.stringify(q.save).length > MAX_SAVE) oops('This save is too big.');
      // The first save of a morning is also kept as that morning's copy.
      const morning = `${g.seed}:${g.day}`, snap = q.save?.S && alone(g) && !g.night && q.save.S.day === g.day && !q.save.S.dead && before.snap !== morning;
      if (snap) s.snap = morning;
      const [, , next] = await Promise.all([
        store.setJSON(`p/${code}/${id}`, s),
        q.save ? store.setJSON(`s/${code}/${id}`, q.save) : null,
        (async () => {
          const news = (Array.isArray(q.news) ? q.news : []).slice(0, 12), day = number(q.prices?.day, 0, 1e6, 0);
          const work = (g) => {
            if (roundOf(g) !== round) return false;
            let c = tick(g, old, now);
            for (const n of news) {
              const t = text(n.t, 120);
              if (!t || g.news.some((x) => x.t === t && x.d === n.d)) continue;
              g.news.push({ n: (g.news.at(-1)?.n || 0) + 1, t, s: text(n.s, 240), d: number(n.d, 0, 1e6, g.day), by: id });
              c = true;
            }
            if (g.news.length > 30) g.news = g.news.slice(-30);
            if (q.prices && day === g.day && g.prices?.day !== day) { g.prices = { day, px: q.prices.px }; c = true; }
            return c;
          };
          return work(structuredClone(g)) ? change('g/' + code, null, (g) => work(g)) : g;
        })(),
        snap ? store.setJSON(slot(code, id, g.day % COPIES), copyOf(g, q.save, now)) : null,
      ]);
      return view(next, st, now);
    },

    // Yes to skipping the day or the night. "at" says which one, so a late tap can't skip the next one too.
    vote: (q, now) => act(q, now, (g, st) => {
      if (g.stage !== 'play' || q.at !== g.day + (g.night ? 'n' : 'd')) return false;
      g.votes[q.id] = 1;
      if (q.force ? g.leader === q.id : voters(g, st, now).every((p) => g.votes[p.id] || p.id === q.id)) turn(g, st, now);
    }),

    unvote: (q, now) => act(q, now, (g) => { if (!g.votes[q.id]) return false; delete g.votes[q.id]; }),

    run: (q, now) => act(q, now, (g) => {
      if (g.stage !== 'play' || !!g.run === !!q.on) return false;
      if (q.on) { g.end = now + g.left; g.run = 1; g.hold = 0; } else { g.left = Math.max(0, g.end - now); g.run = 0; }
    }),

    // Playing alone in jail: the days go by at once.
    jump: (q, now) => act(q, now, (g, st) => {
      if (g.stage !== 'play' || g.players.length > 1) return false;
      for (let i = number(q.days, 1, 200, 1); i > 0; i--) { g.night = 1; turn(g, st, now); }
    }),

    // Playing alone, some things take part of the day. At least 20 seconds stay on the clock.
    pass: (q, now) => act(q, now, (g) => {
      const ms = number(q.secs, 0, 360, 0) * 1000;
      if (g.stage !== 'play' || g.players.length > 1 || !ms) return false;
      // A phone that lost its internet sends this again later. It counts once, and only on the day it was for.
      if (q.pass && (g.passed === q.pass || q.at !== g.day + (g.night ? 'n' : 'd'))) return false;
      if (isId(q.pass)) g.passed = q.pass;
      const less = (left) => Math.max(Math.min(left, 20_000), left - ms);
      if (g.run) g.end = now + less(g.end - now); else g.left = less(g.left);
    }),

    // An apocalypse is the same one for everybody.
    doom: (q, now) => act(q, now, (g) => {
      if (g.doom && !g.doom.over) return false;
      g.doom = { id: (g.doom?.id || 0) + 1, day: g.day, k: text(q.k, 12), sev: number(q.sev, 1, 3, 1), boss: text(q.boss, 40), by: q.id, over: null };
    }),
    doomOver: (q, now) => act(q, now, (g) => {
      if (!g.doom || g.doom.over || g.doom.id !== q.doom) return false;
      g.doom.over = { by: q.id, won: q.won ? 1 : 0, side: q.side === 'join' ? 'join' : '' };
    }),

    won: (q, now) => act(q, now, (g) => { if (g.won) return false; g.won = { by: g.players.some((p) => p.id === q.who) ? q.who : q.id, day: g.day }; }),

    send: (q, now) => act(q, now, (g) => {
      const amt = Math.round(number(q.amt, 0, 1e12, 0)), say = text(q.say, 300), k = /^[a-z]{2,10}$/.test(q.k) ? q.k : '';
      if (!g.players.some((p) => p.id === q.to)) oops('They’re not in this game.');
      if (!amt && !say && !k) oops('There’s nothing to send.');
      if (g.gifts.some((x) => x.id === q.gift)) return false; // the same tap, sent twice
      if (g.gifts.length >= 60) oops('They have too many messages waiting.');
      g.gifts.push({ id: isId(q.gift) ? q.gift : newId(), from: q.id, to: q.to, amt, say, ...(k ? { k, x: note(q.x) } : {}) });
    }),
    got: (q, now) => act(q, now, (g) => {
      const n = g.gifts.length;
      g.gifts = g.gifts.filter((x) => !(x.to === q.id && (q.gifts || []).includes(x.id)));
      return g.gifts.length !== n;
    }),

    async leave({ id, code }) { await leave(id, code); return {}; },
    async kick({ id, code, who }) {
      const g = (await read('g/' + code)).data ?? oops('That game is over.');
      leads(g, id);
      if (who === id) oops('Use Leave the game instead.');
      await leave(who, code);
      return {};
    },
  };

  return async (q, now = Date.now()) => {
    const op = Object.hasOwn(ops, q?.op) ? ops[q.op] : oops('That’s not something the city can do.');
    if (q.id !== undefined && !isId(q.id)) oops('That name is gone.');
    if (q.code !== undefined && q.op !== 'join' && !isCode(q.code)) oops('That code doesn’t look right.');
    return op(q, now);
  };
}

export async function answer(store, request) {
  const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (request.method !== 'POST') return reply(405, { error: 'Send a POST request.' });
  try {
    const q = await request.json();
    return reply(200, await makeGame(store)(q));
  } catch (e) {
    if (e instanceof Oops) return reply(400, { error: e.message });
    if (e instanceof SyntaxError) return reply(400, { error: 'That request was garbled.' });
    console.error(e);
    return reply(500, { error: 'Something broke on our side. Try again.' });
  }
}
