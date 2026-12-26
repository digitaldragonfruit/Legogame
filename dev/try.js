'use strict';
/* A test city for trying new things in a company, on test sites only (see build.mjs). The real site never gets this file.
   The page has no lego-online tag, so it never talks to the server and can't reach anybody's real game. It only remembers itself on this phone. */
const TRYK = 'try-firm-1';
const tryKeep2 = () => {try{localStorage.setItem(TRYK,JSON.stringify({S,U:{...U,neg:null},D}))}catch{}};
const tryLoad = () => {try{const x=JSON.parse(localStorage.getItem(TRYK));if(!x?.S?.cos?.length)return 0;S=link(Object.assign(fresh(),x.S));U=x.U;D=x.D||{};return 1}catch{return 0}};
// Nothing in here should end because you forgot to eat, or because of a fire or a kidnapping
eventMorning = () => {};
const tryEat = () => {S.food=Math.max(4,S.food);S.meals=[];S.sick=0;S.hp=100};
const tryTeam = (k,l) => l.reduce((t,sk)=>[...t,{n:newName(t.map(w=>w.n)),id:++S.nid,sk,mood:70,pay:round5((SERV[k]?.pay||300)*(.7+.12*sk))}],[]).map(w=>({...w,sd:seedOf(w.n)}));
// The small daily choices get their first answer, so days can go by
const tryPick = c => {for(const q of c.small)effect(c,SMALL[c.t][q.i][1][0][1],q.who);for(const q of c.big)effect(c,BIG[c.t][q.i][1].at(-1)[1]);c.small=[];c.big=[]};
const tryDays = n => {for(let i=0;i<n&&!S.dead&&!S.jail&&!S.apoc;i++){S.cos.forEach(c=>c.small&&tryPick(c));tryEat();morning()}U.sheet=null;ban=null};
// A weapons factory with something to sell to everybody: a pistol for the store, a rifle for armies and a suit nobody can buy yet
function tryFactory(){
 S.skills.Technology=Math.max(5,S.skills.Technology);S.skills.Debate=Math.max(4,S.skills.Debate);
 const f=A.dMake('Manufacturing','weapons',{n:'Titan Works',funds:150000,live:1});
 Object.assign(f,{pop:[40,0,0],ads:['small'],aim:'best',auto:1,grew:1,team:tryTeam('weapons',[8,8,7,7,6,6,5,5,4]),suit:{lv:{Flight:2,Armor:2,Power:1},vib:0},marks:[]});
 addProd(f,{n:'Stud Blaster',F:3000,own:1,base:.16,pat:-1}).lv={Accuracy:1,Safety:1};
 addProd(f,{n:'Assault rifle',F:7500,big:1,roy:250,from:'Brickhouse Defense'}).eg=30;
 const m=saveMark(f,'Guardian suit');Object.assign(m,{built:2,made:2,nc:1});
 f.sm={...smCand(f),tr:1,pr:0,did:[]};f.reps=[repOne(f,6),repOne(f,4),repOne(f,7,'mix')];
 const k={id:++S.nid,f:'demo',ps:[m.id]};sqs(f).push(k);f.reps[2].sq=k.id;return f}
function tryNew(mode){
 S=link(fresh());U={lock:0};D={};ban=null;
 Object.assign(S,{mode,heroes:0,goal:'free',day:40,bank:250000,job:null,ji:-1,pay:0,exp:{'Car salesman':2},inbox:[],news:[],name:'Test Bricker'});
 for(let i=0;i<4;i++)newPerson();
 const a=A.dMake('Service','clean',{n:'Sparkle Clean',p:'Top to bottom clean',funds:60000,live:1}),b=A.dMake('Service','sales',{n:'Fast Cars',p:'Shiny used car',funds:60000,live:1});
 Object.assign(a,{pop:[45,0,0],ads:['small'],aim:'best',price:round5(kd(a).fair*1.1),team:tryTeam('clean',[8,7,6,6,5,4,8,6,6,5,5])});
 Object.assign(b,{pop:[45,0,0],ads:['small'],aim:'best',price:round5(kd(b).fair*1.1),team:tryTeam('sales',[9,8,8,7,7,6,6,6,5,5,4,4])});
 const mk=(bo,l)=>{const k={id:++S.nid,bo,nm:''};a.crews=[...(a.crews||[]),k];l.forEach(i=>a.team[i].tm=k.id);const w=a.team[l[0]];w.pay=leadPay(w);putLead(a,k,w)};
 mk(1,[0,1,2,3,4,5]);mk(0,[6,7,8,9,10]);
 a.sm={...smCand(a),tr:1,pr:1,did:[]};a.reps=[repOne(a,7),repOne(a,4)];a.grew=b.grew=1;const f=tryFactory();
 const g=A.dMake('Investing','firm',{n:'Bricker Capital',funds:20000,live:1});g.iv.rep=20;g.iv.per=1;g.iv.story=3;
 tryDays(5);S.inbox=[];S.news=[];S.left=360;S.run=0;for(const c of [a,b,f,g])if(S.cos.includes(c))newChoices(c);
 A.co(g.id,'today');sheet('tryhi');draw();tryKeep2()}
SH.tryhi = () => `<h2>This is a test city</h2><p>Nothing here touches your real game, so break whatever you want. You have four companies on day ${S.day}:</p><ul class="pl"><li><b>Bricker Capital</b> is an investment firm people trust. Raise money, use it for anything, then skip days and see if you can pay it back.</li><li><b>Titan Works</b> is a weapons factory with a pistol, a rifle and a suit that isn’t for sale yet. Everything new is in Sales: who can buy what, demonstrations and sales teams.</li><li><b>Fast Cars</b> has ${S.cos.find(c=>c.k==='sales')?.team.length||12} workers who get the cars ready and hand them over.</li><li><b>Sparkle Clean</b> already has two teams, a sales manager and two salespeople.</li></ul><p>Tap <b>Test city</b> at the top any time to switch company, skip days or start over.</p>${btn('Go to Bricker Capital','tryco|firm','b')}${btn('Go to Titan Works','tryco|weapons','w')}${btn('Go to Fast Cars','tryco|sales','w')}${btn('Go to Sparkle Clean','tryco|clean','w')}`;
SH.demo = () => `<h2>Test city</h2><p>${MODES[S.mode].n}, day ${S.day}. Your real game is safe.</p><p class="lab">Go to</p>${S.cos.map(c=>btn(esc(c.n),'tryco|'+c.k,'b')).join('')}<p class="lab">Let time pass</p>${btn('Skip 1 day','tryskip|1','w')}${btn('Skip 7 days','tryskip|7','w')}${sm('Your daily choices get answered for you.')}<p class="lab">Start over on</p><div class="two">${Object.entries(MODES).map(([k,m])=>btn(m.n,'trynew|'+k,k===S.mode?'g':'w')).join('')}</div>`;
A.demo = () => {U.lock=0;sheet('demo')};
A.tryco = k => {const c=S.cos.find(c=>c.k===k);U.sheet=null;if(c)A.co(c.id,c.t==='Investing'?'today':c.t==='Manufacturing'?'sales':'team')};
A.tryskip = n => {const id=S.co?.id,tab=U.tab;tryDays(+n);if(S.cos.some(c=>c.id===id))A.co(id,tab||'team');U.sheet=null;sheet('trydid',+n)};
SH.trydid = n => `<h2>Day ${S.day}</h2>${S.cos.map(c=>{const h=(c.hist||[]).slice(-n);return kv(esc(c.n)+(n>1?', a day':''),sg(Math.round(sum(h,x=>x)/Math.max(1,h.length))))}).join('')||'<p>All your companies are gone. Start over from Test city.</p>'}${btn('OK','close','yl')}`;
A.trynew = m => {if(MODES[m])tryNew(m)};
// On a computer, the old sample buttons next to the phone don't belong here
document.getElementById('desk').style.display='none';
// The top button says what this is
{const d0=draw;draw=()=>{d0();const b=document.querySelector('.isl');if(b){b.textContent='Test city';b.style.display='block'}}}
if(!tryLoad())tryNew('normal');
draw();setInterval(tryKeep2,2000);addEventListener('pagehide',tryKeep2);
