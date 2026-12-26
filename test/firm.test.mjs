import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const code = (await readFile(new URL('../public/firm.js', import.meta.url), 'utf8')).replace("'use strict';", '');
const setup = await readFile(new URL('../public/trade.js', import.meta.url), 'utf8');
const lists = setup.match(/^const PROM = .*$/m)[0];
// One firm with a plain bank around it. Bonds don't move, so every number here is exact
const g0 = { roll: 0.99 };
const firm = (iv = {}, more = {}) => {
  g0.roll = 0.99;
  const g = vm.runInNewContext(`${lists}
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=()=>0,esc=String,usd=n=>'$'+Math.round(n),short=usd,pl=(n,a)=>n+' '+a,low1=String,val=Number,M=()=>({start:0}),stk=()=>[0,0,1000],push=()=>{};
const cases=[],S={day:1,bank:10000,cos:[],props:[],own:{},px:{},plots:[],cases},D={},A={close(){}},SH={},LIVE={},said=[],mails=[];
const sheet=(...a)=>said.push(a),mail=(...a)=>mails.push(a),headline=()=>{},lawyer=()=>{},startCase=c=>cases.push(c),tx=(t,n)=>{S.bank+=Math.round(n)},steady=()=>0,canDiv=c=>!c.out&&!c.ceo,dvFree=c=>Math.max(0,c.funds),payDiv=(c,n)=>{n=Math.max(0,Math.min(n,dvFree(c)));c.funds-=n;S.bank+=n;return n},sellOff=()=>{};
const report=(c,rev,cost)=>{const out=sum(cost,x=>x[1]);c.funds+=rev-out;c.rep={profit:rev-out,out}};
${code}
;({S,D,A,cases,mails,ivFree,ivDebt,ivTrust,ivGone,investDay,ivBusy})`, { Math: Object.assign(Object.create(Math), { random: () => g0.roll, max: Math.max, min: Math.min, ceil: Math.ceil, floor: Math.floor, round: Math.round }) });
  const c = { id: 1, n: 'Cap', t: 'Investing', own: 100, funds: 10000, hist: [], iv: { prom: 0, per: 1, story: 4, rep: 10, put: 'hold', ...iv }, ...more };
  g.S.cos.push(c); g.S.co = c;
  g.days = (n) => { const o = []; for (let i = 0; i < n; i++) g.investDay(c, o); return o; };
  g.use = (n, to = '') => { g.D.ivn = n; g.D.ivt = to; g.A.ivgo(); };
  return { ...g, c, v: c.iv };
};
// Promise 105% after 5 days with something else as the story: 550 x 10 reputation x a roll of 4 x 5
const GOT = 110000, OWE = 115500;

test('you can take all of the investors’ money, but not a dollar more', () => {
  const { S, A, c, v, use, ivFree } = firm();
  A.raise(4);
  assert.deepEqual([c.funds, v.owe], [10000 + GOT, OWE]);
  use(GOT + 1); assert.equal(S.bank, 10000);
  use(GOT); assert.deepEqual([S.bank, c.funds, ivFree(c)], [10000 + GOT, 10000, 0]);
  use(1); assert.equal(c.funds, 10000);
});

test('it can go straight into another company', () => {
  const { S, A, use } = firm();
  S.cos.push({ id: 2, n: 'Shop', t: 'Service', own: 100, funds: 5 });
  A.raise(4); use(GOT, '2');
  assert.deepEqual([S.bank, S.cos[1].funds], [10000, 5 + GOT]);
});

test('spending borrowed money doesn’t make you richer', () => {
  const { A, use, ivDebt } = firm();
  A.raise(4); use(GOT);
  assert.equal(ivDebt(), OWE - 10000);
});

test('investors are happy when they’re paid on time, whatever you did with it', () => {
  const { S, A, c, v, use, days, ivFree } = firm();
  A.raise(4); use(GOT); S.bank += 50000; days(5);
  assert.deepEqual([v.owe, v.out, v.rep, ivFree(c)], [0, 0, 12, 0]);
  // Everything adds up: the 50,000 you made, minus the 5,500 on top and five days of office
  assert.equal(S.bank + c.funds, 20000 + 50000 - 5500 - 1000);
});

test('being late costs a point for each $10,000 every day, and paying late earns nothing', () => {
  const { S, A, c, v, use, days, cases } = firm({ rep: 50 });
  A.raise(1); use(137500); S.bank = 0; c.funds = 1000; days(5);
  assert.equal(v.owe, 144375);
  assert.deepEqual([v.late, v.rep], [1, 35]);
  days(1); assert.equal(v.rep, 20);
  S.bank = 200000; A.ivpay();
  assert.deepEqual([v.owe, v.late, v.rep, cases.length], [0, 0, 20, 0]);
});

test('you get one day to fix it, and then they take what they can and go to court', () => {
  const { S, A, c, v, use, days, cases, ivTrust } = firm();
  S.cos.push({ id: 2, n: 'Shop', t: 'Service', own: 100, funds: 30000, rep: { out: 1000 } });
  A.raise(4); use(GOT); S.bank = 0; c.funds = 1000; days(5);
  assert.deepEqual([v.late, cases.length], [1, 0]);
  days(1);
  assert.deepEqual([v.owe, S.cos[1].funds, cases.length, ivTrust()], [0, 1000, 1, false]);
});

test('losing or bankrupting the firm doesn’t make the debt go away, and a new firm gets nothing', () => {
  const { S, A, c, v, use, cases, ivGone, ivTrust } = firm();
  A.raise(4); use(GOT); S.bank = 0; c.funds = 500;
  ivGone(c); S.cos.length = 0;
  // 115,000 is missing, which costs 12 points: from 10 to -2
  assert.deepEqual([c.funds, v.owe, v.rep, cases[0].jail, ivTrust()], [0, 0, -2, 2, false]);
});

test('a firm from an older game keeps its deal and can use the money now', () => {
  const { S, c, v, ivFree, days } = firm({ owe: 10500, days: 2, lie: 1 }, { funds: 9000 });
  assert.equal(ivFree(c), 9000);
  days(2);
  assert.deepEqual([v.owe, S.bank + c.funds], [0, 19000 - 400 - 10500]);
});

test('a lie is found the first time on nightmare, and the third time everywhere else', () => {
  // Story 0 is real estate, and this player owns none
  for (const [mode, left, jail] of [['nightmare', [-30, -30, -30], 40], ['hard', [20, 20, 0], 0]]) {
    const { S, A, v, days, cases } = firm({ rep: 20, per: 2, story: 0 });
    S.mode = mode; A.raise(1); g0.roll = 0.1;
    assert.deepEqual([1, 2, 3].map(() => { days(1); return v.rep; }), left);
    assert.equal(cases.length ? cases[0].jail : 0, jail);
  }
});

test('nightmare checks on a 1 or 2, and telling the truth is always safe', () => {
  const a = firm({ rep: 20, per: 2, story: 0 }); a.S.mode = 'nightmare'; a.A.raise(1); g0.roll = 0.34; a.days(3);
  assert.equal(a.v.rep, 20);
  const b = firm({ rep: 20, per: 2, story: 0 }); b.S.mode = 'nightmare'; b.S.props.push({ i: 1 }); b.A.raise(1); g0.roll = 0.1; b.days(3);
  assert.equal(b.v.rep, 20);
});

test('extra choices only build reputation around a deal, and firms that are in trouble can still recover', () => {
  const { S, A, v, ivBusy } = firm({ rep: 5 });
  assert.equal(ivBusy(v), false); // an idle firm gets nothing for being nice, also one from an older game
  A.raise(1); assert.equal(ivBusy(v), true);
  v.owe = 0; v.paid = S.day; S.day += 3; assert.equal(ivBusy(v), true);
  S.day += 1; assert.equal(ivBusy(v), false);
  v.rep = -4; assert.equal(ivBusy(v), true);
});

test('no length of deal earns more reputation than Carson’s own 5 points until it takes over 10 days', () => {
  const PERI = vm.runInNewContext(`${lists};PERI`);
  for (const [days, , rep] of PERI) assert.ok(rep <= 5 || days > 10);
});
