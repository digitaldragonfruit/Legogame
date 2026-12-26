import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const code = await readFile(new URL('../public/fsales.js', import.meta.url), 'utf8');
const g = vm.runInNewContext(`const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),any=a=>a[0],ri=(a)=>a,rnd=()=>1,round5=n=>Math.round(n/5)*5,esc=x=>x,low1=x=>x,pl=(n,a,b)=>n+' '+(n===1?a:b||a+'s'),first=w=>w.n;
const S={day:50,nid:100},U={},A={close(){},pon(id){const p=S.co.prods.find(p=>p.id==id);p.on=p.on?0:1}},SH={},CALLS=1.5,SMMIN=5,copied=[],mails=[];
const sheet=()=>{},mail=(...m)=>mails.push(m),usd=x=>'$'+x,kd=()=>({civ:'Civilians',big:'Military',buy:['Police','The US Army']}),repsOf=c=>c.sm&&c.reps||[],workOf=w=>.6+.1*w.sk,teamWork=()=>10,fairOf=p=>p.F,prodQ=(c,p)=>p.q||1,wage=()=>0,trainFee2=()=>0,smTeach=()=>[],smCand=()=>({n:'Max'}),markV=()=>1,sc0=()=>0,suitOffer=()=>{};
const cutsOf=(l,m)=>l.length?sum(l,w=>(w.cut||0)/100)*m/l.length:0,copyIt=(c,p)=>{p.copied=1;copied.push(p.id);return true};
${code.replace("'use strict';", '')}
;({S,A,mails,copied,sqs,sellerOf,sqIn,sqSells,bigShow,factReps,factDay,toPub,toBig,egOf,owedD,tooLate,wantM,got,addEg})`, {});
const co = (o = {}) => (g.S.co = { id: 1, n: 'F', t: 'Manufacturing', pop: [40, 0, 0], reach: 0, riv: [], cons: [], leads: [], funds: 1e5, team: [1, 2, 3, 4, 5], grew: 1, sm: { n: 'Max' }, prods: [{ id: 1, n: 'Pistol', F: 2800, price: 2800, on: 1, own: 1, last: 5 }, { id: 2, n: 'Rifle', F: 5600, price: 5600, on: 1, big: 1 }], marks: [{ id: 3, n: 'Suit', lv: {}, sell: 0 }], reps: [{ id: 11, n: 'Ann', sk: 5 }, { id: 12, n: 'Bob', sk: 5 }], ...o });

test('the general team sells everything that has no team of its own', () => {
  const c = co(), gen = g.sqs(c)[0];
  assert.equal(g.sqSells(c, gen).length, 3);
  g.A.fnew(3);
  const star = g.sqs(c)[1];
  assert.equal(star.f, 'con');
  assert.equal(g.sqSells(c, gen).length, 2);
  g.A.fgo(12, star.id);
  assert.equal(g.sqIn(c, star).length, 1);
  g.A.fsplit(star.id);
  assert.equal(g.sqIn(c, gen).length, 2);
  assert.equal(g.sqSells(c, gen).length, 3);
});

test('a team can’t be told to sell what nobody can buy', () => {
  const c = co(); g.A.fnew(2);
  const k = g.sqs(c)[1];
  g.A.ffoc(k.id, 'pub'); assert.equal(k.f, 'con');
  g.A.fto(2, 'big'); g.A.ffoc(k.id, 'demo'); assert.equal(k.f, 'demo');
  g.A.ffoc(k.id, 'con'); assert.equal(k.f, 'demo');
});

test('a bad roll makes buyers want it less, and a bad product never catches on', () => {
  const p = { F: 1, eg: 40 };
  g.bigShow(p, 1, 1); assert.equal(p.eg, 25);
  g.bigShow(p, 6, 1); assert.ok(p.eg > 35);
  const bad = { F: 1 }; g.bigShow(bad, 6, .6); assert.equal(bad.eg, 0);
  assert.ok(g.wantM({ eg: 100 }) > g.wantM({ eg: 0 }));
});

test('demonstrations make them want it more, and waiting never makes them forget', () => {
  const c = co(); g.sqs(c)[0].f = 'demo'; c.prods[1].nc = 1;
  for (let i = 0; i < 10; i++) g.factDay(c, [], [], []);
  const n = g.egOf(c.prods[1]); assert.ok(n > 5 && n <= 72);
  c.reps = [];
  for (let i = 0; i < 50; i++) g.factDay(c, [], [], []);
  assert.equal(g.egOf(c.prods[1]), n);
});

test('rivals only copy what you show without selling, and a patent helps a lot', () => {
  const runs = (o) => { let n = 0; for (let i = 0; i < 400; i++) { const c = co({ reps: [], marks: [], prods: [{ id: 1, n: 'X', F: 2800, own: 1, on: 0, nc: 1, shw: 10, ...o }] }); for (let d = 0; d < 10; d++) g.factDay(c, [], [], []); n += c.prods[0].copied || 0; } return n; };
  const open = runs({}), pat = runs({ pat: -1 });
  assert.ok(open > 150); assert.ok(pat < open / 2);
  assert.equal(runs({ nc: 0 }), 0); assert.equal(runs({ shw: 0 }), 0);
});

test('salespeople find customers, but never more than there are, and a cut is paid from what they sold', () => {
  const c = co({ marks: [] }); c.reps[0].cut = 10;
  const ds = [[c.prods[0], 4, 1, 1, 10]];
  g.factReps(c, ds);
  assert.ok(ds[0][1] > 5 && ds[0][1] < 17);
  const cost = []; g.factDay(c, [], ds, cost);
  assert.equal(cost[0][0], 'The salespeople’s part'); assert.ok(cost[0][1] > 0);
});

test('a factory without a sales manager works like before', () => {
  const c = co({ sm: null, marks: undefined }), ds = [[c.prods[0], 4, 1, 1, 10]], cost = [];
  g.factReps(c, ds); g.factDay(c, [], ds, cost);
  assert.equal(ds[0][1], 4); assert.equal(cost.length, 0); assert.ok(!c.sqs);
});

test('it says when you promised more than you can build', () => {
  const c = co({ cons: [{ p: 1, left: 100, due: 53 }] });
  assert.ok(g.tooLate(c)); c.cons[0].due = 80; assert.ok(!g.tooLate(c)); assert.ok(g.owedD(c) > 10);
});
