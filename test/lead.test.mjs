import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const biz = await read('biz.js'), trade = await read('trade.js'), lead = await read('lead.js');
const pick = (re, s = biz) => s.match(re)[0];
const g = vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),any=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rnd=()=>1,round5=n=>n>=2000?Math.round(n/50)*50:Math.round(n/5)*5;
const S={day:50},A={},V2={},mails=[],mail=(...m)=>mails.push(m),usd=x=>'$'+x,wF=()=>1,botWork=()=>0,helpW=()=>0,joinQ=()=>0,skServ=()=>true,M=()=>({mkt:1.16}),fameMul=()=>1,appB=()=>1,wage=c=>sum(c.team,w=>w.pay),newName=()=>'Max',BIG={Service:[]};
const FIELDS={};
${pick(/const SERV = \{[\s\S]*?\n(?=\/\* Manufacturing)/, trade)}
${pick(/const SMALL = \{[\s\S]*?\n(?=Manufacturing:)/, trade)}};
${pick(/^const PAYUP = .*$/m)}\n${pick(/^const kd = .*$/m)}\n${pick(/^const avgSk = .*$/m)}\n${pick(/^const workOf = .*$/m)}\n${pick(/^const teamWork = .*$/m)}\n${pick(/^const teamQ = .*$/m)}
${pick(/^const skUp = [\s\S]*?^const lvls/m).replace(/const lvls$/, '')}
${pick(/^const pf = [\s\S]*?^const shareOf = .*$/m)}
${pick(/^const POACH = [\s\S]*?^const lateNews/m).replace(/const lateNews$/, '')}
${lead.replace("'use strict';", '')}
;({S,A,mails,worthOf,drawOf,whoSold,smDay,bestPrice,priceTry,cheapTeam,newChoices,SMTOP,SERV,SMALL,POACH})`, {});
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
