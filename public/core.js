'use strict';
// Game state and the small helpers every screen uses.
const SKILLS = {Hardworking:5,Social:3,Debate:4,'Money managing':2,Fighting:2,Aiming:1,Technology:3,Intelligence:2,Athleticism:2,Photography:1,Pet:1,Organization:2,Cooking:1,Medical:0,Acting:1,Farming:1,Flying:0};
const pick = (n,m) => {const a=[...Array(m).keys()];return Array.from({length:n},()=>a.splice(Math.floor(Math.random()*a.length),1)[0])};
const fresh = () => ({...fresh4(),day:14,night:0,left:250,run:1,bank:18400,sleep:'Boutique Hotel',at:'bar',apps:['bank','inbox','map','store','jobs','freelance','news','me','connect','property','garage','market','party','place'],
 skills:{...SKILLS},crim:0,crimes:[],stars:0,clean:0,hot:0,hotDays:0,gear:[],lic:[],own:{},px:Object.fromEntries(STK.map(s=>[s[0],[s[1]]])),props:[],loans:[],
 mode:'normal',heroes:1,danger:1,two:0,votes:0,cos:[],cases:[],cashOut:600,card:{},hideout:0,look:null,sale:[48,18,41,25,44,16,33],hag:{},deal:{},off:{},offers:[],
 veh:[],pets:[],scan:0,alerts:[],items:[],rob:{},heist:null,list:[0,4,9,17,27,30],fl:null,ask:{},tip:null,tips:[],paid:'',
 job:'Taxi driver',ji:17,jl:0,jd:4,pay:150,food:2,meals:['Coffee','Hot dog'],sick:0,jail:0,frozen:null,recent:0,record:0,seen:{},dead:0,
 tx:[['Taxi pay',150,14],['Boutique Hotel',-150,14],['Taxi pay',150,13],['Boutique Hotel',-150,13],['Rider tip',400,12]],
 news:[['Election Day is day 60','Campaigns open on day 50. Nobody has signed up yet.',14],['Lights seen in the old castle','It has been empty for years, but neighbors say somebody is in there at night.',13],['Toys R Us pays down its debt','Shares are at $570 this morning.',12]],
 inbox:[{id:1,f:'City Taxi',c:'jobs',s:'Almost there',b:'You’re doing good work. Keep the car clean for a few more days and we’ll talk about a promotion.',d:14,r:0},{id:2,f:'New Bricktrons Bank',c:'bank',s:'Thinking of starting something?',b:'A business license starts at $2,500. Bring your minifigure to the front desk and we’ll set you up.',d:14,r:0,a:[['Show me where','bld|bank']]},{id:3,f:'Boutique Hotel',c:'property',s:'Your room is paid',b:'$150 a night comes out of your bank each morning.',d:12,r:1}],nid:9});
// S.co and S.kase are the company and court case on screen
const link = s => {Object.defineProperty(s,'co',{get(){return s.cos.find(c=>c.id===U.co)||s.cos[0]||null},configurable:true});Object.defineProperty(s,'kase',{get(){return s.cases.find(c=>c.id===U.kc)||s.cases[0]||null},configurable:true});return s};
let U = {lock:1}, D = {}, S = link(fresh()), ban = null, banT = 0, dropId = '', payCb = null, payL = '';
const M = () => MODES[S.mode], nm = b => b==='castle'&&S.hideout?'Criminal Hideout':BLD[b].n, round5 = n => n>=2000?Math.round(n/50)*50:n>=60?Math.round(n/5)*5:Math.max(1,Math.round(n));
const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"'|~]/g,c=>'&#'+c.charCodeAt()+';'), clean = t => String(t||'').replace(/[|~]/g,' ').trim();
const usd = n => (Math.round(n)<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US'), short = n => Math.abs(n)>=1e9?(n<0?'-':'')+'$'+(Math.abs(n)/1e9).toFixed(2)+' billion':Math.abs(n)>=1e6?(n<0?'-':'')+'$'+(Math.abs(n)/1e6).toFixed(1)+' million':usd(n), sg = n => `<span class="${n<0?'dn':'up'}">${n>0?'+':''}${usd(n)}</span>`;
const rnd = (a,b) => a+Math.random()*(b-a), ri = (a,b) => Math.floor(rnd(a,b+1)), any = a => a[Math.floor(Math.random()*a.length)], d6 = () => ri(1,6), cl = (v,a,b) => Math.max(a,Math.min(b,v));
const pl = (n,a,b) => n+' '+(n===1?a:b||a+'s'), an = w => (/^[aeiou]/i.test(w)?'an ':'a ')+w, sum = (a,f) => a.reduce((t,x)=>t+f(x),0), low1 = t => t.charAt(0).toLowerCase()+t.slice(1), wday = d => WD[(d??S.day)%7];
const six = n => n<=0?'No chance':n>=6?'Certain':n+' in 6', rollUp = n => n<=1?'Any roll works':n>=6?'Roll a 6':`Roll ${n} or more`;
const svg = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${G[k]}</svg>`;
const app = id => APPS.find(a=>a.id===id), has = id => S.apps.includes(id);
const tile = (id,s='s') => {const a=app(id)||APPS[0];return `<span class="tile ${s} ${a.y?'y':''}" style="background:${a.c}">${svg(a.ic||a.id)}</span>`};
const btn = (t,a,c='',dis='') => `<button class="btn ${c}" data-a="${a}" ${dis?'disabled':''}>${t}</button>`;
const row = (t,s,v='',a='',l='',c='') => {const k=a?'button':'div';return `<${k} class="row ${c}" ${a?`data-a="${a}"`:''}>${l}<span class="g"><b>${t}</b>${s?`<small>${s}</small>`:''}</span><span class="v">${v}</span>${a?'<span class="chev" aria-hidden="true">›</span>':''}</${k}>`};
const opt = (on,a,t,s='',v='',dis='') => `<button class="opt ${on?'on':''}" data-a="${a}" ${on===true||on===false?`aria-pressed="${!!on}"`:''} ${dis?'disabled':''}><span class="g"><b>${t}</b>${s?`<small class="sm">${s}</small>`:''}</span>${v!==''?`<b>${v}</b>`:''}</button>`;
const list = h => `<div class="list">${h}</div>`, box = h => `<div class="list bx">${h}</div>`, sec = (h,b) => `<section class="sec">${h?`<h3>${h}</h3>`:''}${b}</section>`, card = h => `<div class="card">${h}</div>`, sm = t => `<p class="sm">${t}</p>`, kv = (a,b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`;
const gem = (c,k) => `<svg viewBox="0 0 32 28" aria-hidden="true">${k==='o'?`<circle cx="16" cy="14" r="12" fill="${c}"/><circle cx="16" cy="13" r="8" fill="#fff" opacity=".28"/>`:k==='r'?`<rect x="2" y="6" width="28" height="17" rx="2.500" fill="${c}"/><rect x="2" y="6" width="28" height="4" rx="2" fill="#fff" opacity=".35"/>`:k==='q'?`<rect x="5" y="3" width="22" height="22" rx="2.500" fill="${c}"/><rect x="5" y="3" width="22" height="4" rx="2" fill="#fff" opacity=".35"/>`:`<path d="M8 2h16l7 9-15 16L1 11z" fill="${c}" stroke="#0003"/><path d="M8 2h16l-4 9h-8z" fill="#fff" opacity=".45"/><path d="M12 11h8l-4 16z" fill="#000" opacity=".13"/>`}</svg>`;
const pieces = n => {let o='';for(const [t,v,c,k] of PCS){const q=Math.floor(n/v);if(q){n-=q*v;o+=`<span>${gem(c,k)}${q} × ${t.toLowerCase()}</span>`}}return `<div class="pcs">${o}</div>`};
const PIP={1:[[12,12]],2:[[6,6],[18,18]],3:[[6,6],[12,12],[18,18]],4:[[6,6],[18,6],[6,18],[18,18]],5:[[6,6],[18,6],[12,12],[6,18],[18,18]],6:[[6,5],[18,5],[6,12],[18,12],[6,19],[18,19]]};
const dice = (a,bad=0,c='') => `<div class="dice">${[1,2,3,4,5,6].map(i=>`<button class="${bad?(i<=bad?'hit':'ok'):''}" data-a="${a}|${i}" aria-label="I rolled a ${i}"><svg viewBox="0 0 24 24" fill="${bad&&i>bad?'#17181a':'#fff'}">${PIP[i].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.700"/>`).join('')}</svg></button>`).join('')}</div><button class="lnk ${c}" data-a="${a}|r">No die nearby? Roll it for me</button>`;
const num = (id,step,live,label) => `<div class="step"><button data-a="bump|${id}|-${step}" aria-label="${step} less">−</button><input id="${id}" type="number" inputmode="decimal" min="0" value="${D[id]}" data-d="${id}" data-live="${live}" aria-label="${label}"><button data-a="bump|${id}|${step}" aria-label="${step} more">+</button></div>`;
const LIVE = {dep:()=>D.dep?pieces(D.dep):'',wd:()=>pieces(D.wdn||0)};
const live = k => `<div class="sm" id="lv-${k}">${LIVE[k]()}</div>`;
const val = v => v==='r'?d6():+v;
const stars = n => `<div class="stars" role="img" aria-label="${n} of 5 wanted stars">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24" fill="${i<=n?'#ffcf00':'#4a4e55'}">${G.star}</svg>`).join('')}</div>`;
const fig = `<svg viewBox="0 0 104 118" aria-hidden="true"><path d="M26 118 34 72h36l8 46z" fill="#c4160d"/><path d="M26 118 34 72h9l-6 46z" fill="#000" opacity=".16"/><path d="m34 74-14 10-6 34h13l7-22zM70 74l14 10 6 34H77l-7-22z" fill="#a8120a"/><path d="m44 72 8 11 8-11z" fill="#fff"/><rect x="42" y="62" width="20" height="10" fill="#dba800"/><rect x="26" y="20" width="52" height="45" rx="13" fill="#ffcf00"/><path d="M26 33a13 13 0 0 1 13-13h4a13 13 0 0 0-10 13v19a13 13 0 0 0 10 13h-4a13 13 0 0 1-13-13z" fill="#000" opacity=".1"/><path d="M23 35c-3-20 12-28 30-27 20 0 30 10 28 28l-6-3c-1-7-4-9-10-9-9 3-22 3-31 0-5 1-6 5-6 9z" fill="#5a2d14"/><circle cx="42" cy="42" r="3.200"/><circle cx="62" cy="42" r="3.200"/><path d="M42 52q10 8 20 0" fill="none" stroke="#17181a" stroke-width="2.600" stroke-linecap="round"/></svg>`;
const hd = (id,t,x='') => {const a=app(id);return `<header class="hd ${a.y?'y':''}" style="background:${a.c}"><div class="top"><button class="ib" data-a="back1" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg></button><h2>${t}</h2><button class="ib q" data-a="help|${id}" aria-label="How ${a.n} works"><span>?</span></button></div>${x}</header>`};
const tabs = (l,on) => `<nav class="tabs ${l.length>5?'two':''}" ${l.length>5?`style="--n:${Math.ceil(l.length/2)}"`:''}>${l.map(t=>`<button class="${t[0]===on?'on':''}" data-a="tab|${t[0]}">${t[1]}${t[2]?` <i>${t[2]}</i>`:''}</button>`).join('')}</nav>`;
const areaOf = b => (AREAS.find(a=>a.b.includes(b))||{n:'Lego City'}).n;
const pic = b => BLD[b].i?`<img class="ph" src="img/${BLD[b].i}.jpg" alt="${nm(b)} in your Lego city">`:'';

/* things that change the game */
const tx = (t,n) => {n=Math.round(n);S.bank+=n;S.tx.unshift([t,n,S.day]);S.tx.length=Math.min(S.tx.length,16)};
const banner = (id,t,s,a) => {ban={id,t,s,a};clearTimeout(banT);banT=setTimeout(()=>{ban=null;draw()},6500)};
const mail = (f,c,s,b,a) => {const m={id:++S.nid,f,c,s,b,a,d:S.day,r:0};S.inbox.unshift(m);S.inbox.length=Math.min(S.inbox.length,30);banner('inbox',f,s,'msg|'+m.id);return m};
const headline = (t,s) => {S.news.unshift([t,s,S.day]);S.news.length=Math.min(S.news.length,12);NET.news?.(t,s)};
const ready = id => !!(app(id).ok&&app(id).ok(S)&&!has(id));
const tell = id => {if(ready(id)&&!S.seen[id]){S.seen[id]=1;banner('store','App Store',app(id).n+' is ready to get','store|'+id)}};
const sheet = (n,...a) => {U.sheet=[n,...a]}, say = (...a) => sheet('say',...a);
// A sheet you can't walk away from, because it would get you out of something that already happened. Whatever answers it calls met()
const must = (...a) => {S.must=a;sheet(...a)}, met = () => {S.must=null};
// Something that takes part of the day. In a party the clock belongs to everybody, so it only moves when you play alone.
const passT = n => {S.left=Math.max(Math.min(20,S.left),S.left-n);if(NET.on&&!NET.many()){const g=NET.game;
  // The clock on this phone moves right away, so nothing can be done twice while the message is on its way
  if(g.run)g.end=Math.min(g.end,Math.max(Date.now()+NET.skew+20000,g.end-n*1000));else g.left=Math.min(g.left,Math.max(20000,g.left-n*1000));
  NET.call('pass',{secs:n}).catch(()=>{})}};
const need = (b,a) => {if(S.at===b){U.sheet=null;return true}sheet('walk',b,a);return false};
const pay = (n,t,cb,l) => {if(S.apoc)return sheet('say','Money doesn’t work right now',NOMONEY,'Open Survive','open|apoc');payCb=cb;payL=l||t;sheet('pay',Math.round(n),t)};
const isStk = c => c.t==='Corp'&&!c.priv;
const worth = () => S.bank+sum(S.props,p=>MKT[p.i][1])+sum(S.veh.filter(v=>!v.hired),v=>VEH[v.i][1])+sum(S.pets,p=>PETS[p.i][1])+sum(S.plots.filter(p=>p.own),p=>LAND[p.i][1]+bVal(p))+sum(S.psh||[],p=>p.v)+sum(S.esc||[],e=>e.g.v)+sum(Object.entries(S.own),([k,q])=>q*S.px[k].at(-1))+sum(S.cos.filter(c=>!isStk(c)),c=>coVal(c)*c.own/100)-sum(S.loans,l=>l.left);
// Set for a moment when a contact made a case go away, so no lawyer writes about it
let noCase=0;const calledOff = () => {noCase=1;queueMicrotask(()=>noCase=0)};
const startCase = c => {noCase=0;if(S.rat&&c.role==='accused'){mail('Your police contact','burner','We handled it',`The ${low1(c.title)} thing went away. Keep listening.`);calledOff();return null}if(perk('cop')&&c.role==='accused'&&!c.civil&&!c.suit&&!c.life&&c.jail<=5){S.extra.cop=0;mail('Your family at the station','inbox','Just this once',`We talked to them about the ${low1(c.title)} thing. There won’t be a case. We can’t do that again.`);calledOff();return null}c={id:++S.nid,law:0,day:1,asked:0,...c};if(c.role==='accused'&&!c.suit&&!c.civil)raided(c);S.cases.push(c);U.kc=c.id;if(!has('court')){S.apps.push('court');dropId='court'}return c};
const chance = k => {let n=cl(sum(k.ev,e=>e[1]),0,6);if(k.law===2)n=k.role==='accused'?Math.ceil(n/2):Math.min(6,n*2);if(k.role==='accused'&&n)n=cl(n+M().court,1,6);return n};
const lawyer = (b,k) => k&&!noCase&&mail('Dana Whitlock, lawyer','court','I’ll represent you',b+'\n\nThe case is in your Courtroom app.',[['Open the case','kase|'+k.id]]);
/* On the website several phones share one city. net.js fills these in. Everything here also works without it. */
const NET = {on:0,page:document.querySelector('meta[name="lego-online"]')?'load':null};
// The same numbers on every phone, for things that happen to the whole city
const seeded = (tag,f) => {if(!NET.on)return f();let h=[...String(NET.game.seed+tag)].reduce((t,c)=>Math.imul(t^c.charCodeAt(),16777619)>>>0,2166136261);const was=Math.random;Math.random=()=>{h=h+0x6D2B79F5>>>0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=was}};
const rule = k => NET.on?NET.game.rules[k]:null;
const roomAt = s => s.props.some(p=>p.home&&!p.burn&&p.rents.length<p.fl), hasPlace = s => !!s.sleep||roomAt(s);
const SH = {}, V = {}, A = {}; // sheets, app screens and actions, filled in by the other files
