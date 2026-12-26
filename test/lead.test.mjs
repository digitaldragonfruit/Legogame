import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const biz = await read('biz.js'), trade = await read('trade.js'), lead = await read('lead.js'), crew = await read('crew.js');
const pick = (re, s = biz) => s.match(re)[0];
const g = vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),any=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rnd=()=>1,round5=n=>n>=2000?Math.round(n/50)*50:Math.round(n/5)*5;
const DEALS={},FREPS=10,startDeal=d=>{g0.deal=d},mayTalk=()=>1,g0={};
const S={day:50,nid:0},A={close(){}},V2={},SH={},D={},U={},sheet=()=>{},seedOf=()=>1,pl=(n,a,b)=>n+' '+(n===1?a:b||a+'s'),low1=x=>x,fullW=c=>c.team.length>=24,mails=[],mail=(...m)=>mails.push(m),usd=x=>'$'+x,wF=()=>1,botWork=()=>0,helpW=()=>0,joinQ=()=>0,skServ=()=>true,M=()=>({mkt:1.16}),fameMul=()=>1,appB=()=>1,HMPAY=250,newName=()=>'Max',BIG={Service:[]};
const FIELDS={};
${pick(/const SERV = \{[\s\S]*?\n(?=\/\* Manufacturing)/, trade)}
${pick(/const SMALL = \{[\s\S]*?\n(?=Manufacturing:)/, trade)}};
${pick(/^const PAYUP = .*$/m)}\n${pick(/^const kd = .*$/m)}\n${pick(/^const avgSk = .*$/m)}\n${pick(/^const wage = .*$/m)}\n${pick(/^const workOf = .*$/m)}\n${pick(/^const teamWork = .*$/m)}\n${pick(/^const teamQ = .*$/m)}
${pick(/^const skUp = [\s\S]*?^const lvls/m).replace(/const lvls$/, '')}
${pick(/^const pf = [\s\S]*?^const shareOf = .*$/m)}
${pick(/^const POACH = [\s\S]*?^const lateNews/m).replace(/const lateNews$/, '')}
${lead.replace("'use strict';", '')}
${crew.replace("'use strict';", '')}
;({S,A,D,crewDay,askers,headOf,inCrew,teamWork,extraOf,wage,loose,gift,repsOf,repCand,smCand,V2,avgSk,CREWN,mails,worthOf,drawOf,whoSold,smDay,bestPrice,priceTry,cheapTeam,newChoices,SMTOP,SERV,SMALL,POACH})`, {});
const team = (n, sk) => Array.from({ length: n }, (_, i) => ({ n: 'W' + i, sk, mood: 70, pay: 400 }));
const co = (o) => ({ id: 1, n: 'Cars', t: 'Service', k: 'sales', live: 1, price: 755, funds: 50000, aim: 'best', pop: [60, 0, 0], reach: 0, riv: [], team: team(10, 10), ...o });

test('people pay more for a trained team and more of them come, but not for a new one', () => {
  assert.equal(g.worthOf(co({ team: team(5, 4) })), g.SERV.sales.fair);
  assert.equal(g.drawOf(co({ team: team(5, 5) })), 1);
  assert.ok(g.worthOf(co()) > g.SERV.sales.fair * 1.15);
  assert.ok(g.drawOf(co()) > 1.5);
});

test('the sales manager shares out every sale, trains one person and writes down the cost', () => {
  const c = co({ team: [...team(4, 10), { n: 'New', sk: 3, mood: 70, pay: 300 }], sm: { n: 'Max', tr: 1, pr: 0 } }), cost = [];
  g.smDay(c, 7, 7000, 840, { time: 0, riv: 1, price: 0 }, cost);
  assert.equal(c.team.reduce((t, w) => t + w.log[0][0], 0), 7);
  assert.ok(Math.abs(c.team.reduce((t, w) => t + w.log[0][1], 0) - 7000) < 5);
  assert.equal(c.team[4].sk, 4);
  assert.ok(c.team[4].pay > 300);
  assert.deepEqual([...cost[0]], ['Training', 500]);
  for (let i = 0; i < 9; i++) g.smDay(c, 0, 0, 0, {}, []);
  assert.ok(c.team.every((w) => w.log.length === 7));
});

test('without a sales manager nobody is trained, and a broke company does not pay for training', () => {
  for (const o of [{}, { sm: { n: 'Max', tr: 1 }, funds: 100 }]) {
    const c = co({ team: team(5, 3), ...o }), cost = [];
    g.smDay(c, 3, 2000, 300, {}, cost);
    assert.ok(c.team.every((w) => w.sk === 3));
    assert.equal(cost.length, 0);
  }
});

test('the price a sales manager picks beats the old one and is never silly', () => {
  const c = co(), p = g.bestPrice(c), w = g.worthOf(c);
  assert.ok(p <= w * g.SMTOP * 1.02);
  assert.ok(g.priceTry(c, p / w) > g.priceTry(c, 755 / w));
});

test('a team that asks too little hears about it once, not every day', () => {
  const c = co();
  g.cheapTeam(c); g.cheapTeam(c);
  assert.equal(g.mails.length, 1);
});

test('rivals try to hire somebody away once a week at most, and picking choices always ends', () => {
  assert.match(g.SMALL.Service[g.POACH][0], /offered \$ a job/);
  const c = co({ team: team(20, 10) }), days = [];
  for (let i = 0; i < 200; i++) { g.S.day++; g.newChoices(c); assert.equal(c.small.length, 8); const n = c.small.filter((q) => q.i === g.POACH).length; assert.ok(n < 2); if (n) days.push(g.S.day); }
  assert.ok(days.length > 5 && days.every((d, i) => !i || d - days[i - 1] >= 7));
});

const crewed = (ld, n = 5, o = {}) => { const c = co(o); c.crews = [{ id: 7, bo: 0, nm: 'W0' }]; c.team.slice(0, n).forEach((w) => { w.tm = 7; }); c.team[0].ld = ld; return c; };
const selling = (n, o = {}) => co({ sm: { n: 'Max', tr: 0, pr: 0 }, reps: Array.from({ length: n }, (_, i) => ({ id: 90 + i, n: 'R' + i, sk: 8, mood: 70, pay: 400, ty: 0 })), ...o });

test('each kind of lead helps their own team, and somebody steps up when the lead leaves', () => {
  const base = co();
  assert.ok(g.teamWork(crewed('quick')) > g.teamWork(base) * 1.05);
  assert.ok(g.worthOf(crewed('fine')) > g.worthOf(base) * 1.05);
  assert.ok(g.wage(crewed('cheap')) < g.wage(base));
  const c = crewed('quick', 5, { grew: 1 });
  c.team.shift();
  assert.equal(g.teamWork(c), g.teamWork(co({ team: team(9, 10) })));
  const m = g.mails.length;
  g.crewDay(c, 0, []); g.crewDay(c, 0, []);
  assert.equal(g.mails.length, m + 1);
  assert.equal(c.team.filter((w) => w.ld).length, 1);
});

test('salespeople do none of the work, and bring in customers but never more than the town has', () => {
  const c = selling(4);
  assert.equal(g.teamWork(c), g.teamWork(co()));
  assert.equal(g.wage(c), g.wage(co()) + 400 + 1600);
  assert.equal(g.extraOf(co(), 10, 30), 0);
  const few = g.extraOf(c, 10, 30), full = g.extraOf(c, 30, 30);
  assert.ok(few > 4 && few < 26);
  assert.ok(full < few);
  assert.equal(g.extraOf(c, 40, 30), 0);
  c.sellx = 7; g.smDay(c, 9, 7000, 900, {}, []);
  assert.equal(c.reps.reduce((t, w) => t + w.log[0][0], 0), 7);
});

test('only a sales manager can hire salespeople, and they leave together', () => {
  const c = co({ team: team(4, 5) }); g.S.co = c;
  g.A.rephire('0'); assert.equal(g.repsOf(c).length, 0);
  g.A.smgo('1'); assert.ok(!c.sm);
  c.team = team(5, 5); g.A.smgo('1'); assert.ok(c.sm);
  for (let i = 0; i < 9; i++) { g.S.day += 3; g.A.rephire('0'); }
  assert.equal(g.repsOf(c).length, 6);
  assert.equal(c.team.length, 5);
  g.A.smgo('0'); assert.equal(g.repsOf(c).length, 0);
});

test('one lead a day comes to you with something small, and leads teach up to their own level', () => {
  const c = crewed('kind');
  assert.equal(g.askers(c).length, 6);
  assert.equal(g.askers(co()).length, 10);
  c.team[0].sk = 6; c.team[1].sk = 3; c.team[2].sk = 6;
  for (let i = 0; i < 20; i++) { g.S.day++; g.crewDay(c, 0, []); }
  assert.equal(c.team[1].sk, 6);
  assert.equal(c.team[2].sk, 6);
  assert.equal(g.askers(c).length, 5);
});

test('a bonus is only paid on a fully booked day', () => {
  const c = crewed('quick', 10); c.crews[0].bo = 1;
  const slow = [], busy = [];
  g.crewDay(c, 0, slow); g.crewDay(c, 1, busy);
  assert.ok(!slow.some((x) => x[0] === 'Bonuses'));
  assert.equal(Math.round(busy.find((x) => x[0] === 'Bonuses')[1]), 400);
});

test('teams fill themselves, new people join one, and there is always exactly one lead', () => {
  const c = co({ team: team(6, 5) }); g.S.co = c;
  g.A.tmgo('0', 'own', '0');
  assert.equal(g.inCrew(c, c.crews[0]).length, 6);
  assert.equal(c.team[0].pay, 500);
  g.A.tmgo('0', 'own', '1');
  assert.deepEqual([...c.crews].map((k) => g.inCrew(c, k).length), [3, 3]);
  c.team.push({ n: 'New', sk: 2, mood: 60, pay: 300 }); g.crewDay(c, 0, []);
  assert.equal(g.loose(c).length, 0);
  g.A.tmgo(String(c.crews[0].id), 'out', '0');
  g.A.tmgo(String(c.crews[1].id), 'own', String(c.team.findIndex((w) => !w.ld && w.tm === c.crews[1].id)));
  for (const k of c.crews) assert.equal(g.inCrew(c, k).filter((w) => w.ld).length, 1);
  for (const k of [...c.crews]) g.A.tmend(String(k.id));
  assert.ok(c.team.every((w) => !w.tm && !w.ld));
});

test('a company that never makes a team or hires a sales manager plays the same as before', () => {
  const c = co({ team: team(12, 6) }), cost = [], m = g.mails.length;
  for (let i = 0; i < 5; i++) { g.S.day++; g.smDay(c, 5, 4000, 600, {}, cost); g.crewDay(c, 1, cost); }
  assert.equal(cost.length, 0);
  assert.equal(g.mails.length, m + 1);
  assert.equal(g.askers(c).length, 12);
});
