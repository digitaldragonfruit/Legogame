'use strict';
/* The website version: accounts, parties, the shared clock and city, and saving to the server.
   index.html on the website turns this on with <meta name="lego-online">. */
const ONLINE = !!document.querySelector('meta[name="lego-online"]');
const keep = {get(k){try{return JSON.parse(localStorage.getItem('lego-'+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('lego-'+k):localStorage.setItem('lego-'+k,JSON.stringify(v))}catch{}}};
const uid = () => (Math.random().toString(36)+'00000000').slice(2,10)+Date.now().toString(36).slice(-4);

/* talking to the server */
Object.assign(NET,{me:null,people:[],game:null,status:{},waiting:[],skew:0,busy:0,bad:0,err:'',outNews:[],saved:'',applying:0,
 device:keep.get('device')||uid(),
 async call(op,args={},pre){
  const body={op,...(NET.me?{id:NET.me}:{}),...(NET.game&&op!=='join'&&op!=='newGame'?{code:NET.game.code,round:NET.game.round||0}:{}),device:NET.device,...args};let r,d;
  try{r=await fetch('/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});d=await r.json()}catch{NET.bad++;throw new Error('Can’t reach the city. Check your internet.')}
  NET.bad=0;if(!r.ok)throw Object.assign(new Error(d.error||'Something broke. Try again.'),{told:1});
  if(d.people)NET.people=d.people;
  if(d.game){const g=NET.game;if(g&&g.code===d.game.code&&(d.now||0)<NET.at)return d;NET.at=d.now;NET.skew=d.now-Date.now();NET.game=d.game;NET.status=d.status;NET.waiting=d.waiting;pre?.(d);if(NET.on){skipOwed();step()}}
  return d}});
const go = async f => {if(NET.busy)return;NET.busy=1;NET.err='';draw();try{await f()}catch(e){if(!e.told&&!/reach/.test(e.message))console.error(e);NET.err=e.message;if(NET.on&&!NET.page)sheet('say','That didn’t work',e.message)}NET.busy=0;draw()};

/* what the rest of the game asks about the party */
const them = () => NET.game.players.filter(p=>p.id!==NET.me), nameOf = id => NET.game.players.find(p=>p.id===id)?.name||'Somebody', leader = () => NET.game.leader===NET.me;
Object.assign(NET,{
 many:()=>NET.on&&NET.game.players.length>1,
 past:d=>NET.game.past[d]||[0,1,0],
 others:()=>them().map(p=>{const s=NET.status[p.id]?.score;return {n:p.name,w:s?.worth||0,st:s?.job||(s?'Out of work':'Not here yet')}}),
 ownerOf:i=>!NET.on||rule('land')==='unlimited'?'':them().find(p=>NET.status[p.id]?.score?.land?.includes(+i))?.name||'',
 jobBy:i=>!NET.on||rule('share')?'':them().find(p=>NET.status[p.id]?.score?.jobId===i)?.name||'',
 news(t,s){if(NET.on&&!NET.applying)NET.outNews.push({t,s,d:S.day})},
 doom(){if(NET.on&&!NET.applying){S.apoc.wid=0;tellDoom()}},
 doomOver(won){const a=S.apoc;if(NET.on&&!NET.applying&&a?.wid)NET.call('doomOver',{doom:a.wid,won:won?1:0,side:a.side}).catch(()=>{})},
 won(){if(NET.on)NET.call('won',{who:NET.me}).catch(()=>{})},
 sleepBill(o){const c=S.slp??150,at=S.sleep;if(!at||!c)return;if(S.bank>=c&&!S.frozen){tx(at,-c);o.push(['Room at the '+at,-c])}else if(cash()>=c){spendCash(c);o.push([`The ${at} took ${usd(c)} of your cash. Put it back in the tray.`])}else{S.sleep='';o.push(['You couldn’t pay for your room at the '+at+'. You need a new place to sleep.'])}}});
/* Time you spent that the server hasn't heard about yet. This phone's clock moves right away, and it stays moved when there's no internet. */
const owedNow = () => (S.owe||[]).filter(o=>o.at===at());
const skipOwed = (l=owedNow()) => {if(NET.many())return;const g=NET.game,n=sum(l,o=>o.n)*1000,now=Date.now()+NET.skew,less=t=>Math.max(Math.min(t,20000),t-n);if(!n)return;if(g.run)g.end=now+less(g.end-now);else g.left=less(g.left)};
NET.pass = n => {const o={id:uid(),at:at(),n};S.owe=[...owedNow(),o];skipOwed([o]);tellTime()};
let telling=0;
function tellTime(){const o=NET.on&&!telling&&owedNow()[0];if(!o)return;telling=1;const gone=()=>{S.owe=S.owe?.filter(x=>x.id!==o.id)};
 NET.call('pass',{secs:o.n,at:o.at,pass:o.id},gone).then(()=>{gone();telling=0;tellTime()},e=>{if(e.told)gone();telling=0})}
const quietly = f => {NET.applying++;try{return f()}finally{NET.applying--}};

/* An apocalypse is the same one for everybody */
let doomBusy=0;
function tellDoom(){const a=S.apoc;if(!a||a.wid||doomBusy)return;
 const d=NET.game.doom;if(d&&d.over&&S.doomed!==d.id&&d.day>=S.day-1){a.wid=S.doomed=d.id;return}
 doomBusy=1;NET.call('doom',{k:a.k,sev:a.sev,boss:a.boss},()=>{const d=NET.game.doom;if(S.apoc&&d){S.apoc.wid=S.doomed=d.id;S.apoc.k=d.k;S.apoc.sev=d.sev;S.apoc.boss=d.boss}}).catch(()=>{}).finally(()=>{doomBusy=0})}
function sameDoom(){const d=NET.game.doom;if(!d)return false;
 if(!d.over){if(S.apoc||S.doomed===d.id||S.jail)return false;quietly(()=>startApoc(d.k,d.sev,d.boss));S.apoc.wid=S.doomed=d.id;S.apoc.d=Math.max(0,S.day-d.day);S.night=NET.game.night;U.sheet=null;open2('apoc');return true}
 if(!S.apoc||S.apoc.wid!==d.id)return false;
 const who=nameOf(d.over.by),j=S.apoc.side==='join';NET.saver=d.over.won;quietly(()=>endApoc(0));NET.saver=0;S.night=NET.game.night;
 if(d.over.won&&!j&&!S.mega){const s=U.sheet,more=s?.[0]==='say'?s[2]:'';sheet('say',d.over.side==='join'?esc(who)+' runs the city now':esc(who)+' ended it',(d.over.side==='join'?'They joined the other side, and it worked. ':'The city is waking up. ')+more)}return true}

/* Keeps this phone in step with the party. Returns nothing, draws if something changed. */
const at = () => NET.game.day+(NET.game.night?'n':'d'), clockLeft = () => {const g=NET.game;return Math.max(0,Math.ceil((g.run?g.end-Date.now()-NET.skew:g.left)/1000))};
const fighting = () => S.ff&&!S.ff.over||inCrime();
function step(){const g=NET.game;if(!NET.on||NET.page||g.stage!=='play')return;if((S.round||0)!==(g.round||0))return dayOne(S);const was=JSON.stringify([S.day,S.night,S.votes,S.apoc?.wid,S.news[0],S.inbox[0]?.id,S.mode,g.players,g.run,NET.waiting,S.won,U.sheet?.[0]]);
 const r=g.rules;S.mode=r.mode;S.run=g.run;S.two=NET.many()?1:0;
 if(!S.dead)freeMe();
 if(S.dead){S.day=g.day;S.night=g.night}
 else if(S.day<g.day&&!fighting())mornings();
 else if(S.day===g.day&&g.night&&!S.night)nightfall();
 S.votes=g.votes[NET.me]?1:0;S.left=clockLeft();
 if(S.day===g.day&&!S.dead&&!fighting()){if(S.apoc&&!S.apoc.wid)tellDoom();sameDoom();samePrices()}
 for(const n of g.news)if(n.n>(S.newsN||0)){S.newsN=n.n;if(n.by!==NET.me&&!S.news.some(x=>x[0]===n.t&&x[2]===n.d)){S.news.unshift([n.t,n.s,n.d]);S.news.length=Math.min(S.news.length,12)}}
 presents();flushQ();whoWon();
 if(was!==JSON.stringify([S.day,S.night,S.votes,S.apoc?.wid,S.news[0],S.inbox[0]?.id,S.mode,g.players,g.run,NET.waiting,S.won,U.sheet?.[0]]))redraw()}
// Doesn't redraw under somebody's fingers while they type
const typing = () => {const e=document.activeElement;return !!e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&$('screen').contains(e)};
let owed=0;const redraw = () => {if(typing())owed=1;else{owed=0;draw()}};
document.addEventListener('focusout',()=>setTimeout(()=>{if(owed)redraw()},250));

function mornings(){const g=NET.game,from=NET.from=S.day;let n=0;
 while(S.day<g.day&&!S.dead&&n++<400){
  if(S.apoc&&!S.apoc.slept&&!S.jail){S.night=1;if(!/^(anight|adeath)$/.test(U.sheet?.[0])){U.app=null;U.lock=0;sheet(S.apoc.hitd&&killN()?'adeath':'anight')}return}
  U.sheet=U.app=U.neg=null;S.runc=S.ff=null;if(S.jail)S.job=null,S.ji=-1,S.pay=0;if(S.apoc)S.apoc.slept=S.apoc.slept||1;const pr=S.day+1===g.day;morning();
  if(S.gene)S.sick=0;if(S.hate){const back=Math.round(35*(1-hateN()));S.love+=back-(S.hateb||0);S.hateb=back;if(!hateN())S.hate=S.hateb=0}
  if(S.jail&&--S.jail<=0){S.jail=0;S.stars=0;const t=seizeHot()+freed();sheet('say','You’re out','You did your time. Your job didn’t wait for you.'+t)}
  if(S.runc)S.runc=null}
 U.lock=0;if(S.day-from>1&&S.over?.o){S.over.o.unshift([`${pl(S.day-from,'day')} went by while you were away.`])}
 S.votes=0;if(g.night&&S.day===g.day)nightfall();dirty=1}

// Shares cost the same on every phone. The first phone to reach the morning says what the prices are.
function samePrices(){const g=NET.game,p=g.prices;if(!NET.many()||S.pxd===S.day)return;if(p?.day===S.day){S.pxd=S.day;for(const k in S.px)if(p.px[k]&&!S.apoc)S.px[k]=[...S.px[k].slice(0,-1),+p.px[k]||S.px[k].at(-1)]}}
function presents(){const l=NET.game.gifts.filter(x=>x.to===NET.me);if(!l.length)return;S.gotg??=[];for(const x of l)if(!S.gotg.includes(x.id)){S.gotg.push(x.id);const who=nameOf(x.from);if(x.amt)tx('From '+who,x.amt);if(x.k&&x.k!=='div'){fromPeer(x);continue}if(x.k)fromPeer(x);if(x.k==='div'&&!x.amt)continue;mail(who,x.amt?'bank':'inbox',x.amt?`Sent you ${usd(x.amt)}`:'A message',(x.say||'No note.')+(x.amt?`\n\nIt’s in your bank.`:''),[['Answer','sendto|'+x.from]])}
 S.gotg=S.gotg.slice(-80);dirty=1;const ids=l.map(x=>x.id);checkIn().then(ok=>ok&&NET.call('got',{gifts:ids})).catch(()=>{})}
function whoWon(){const g=NET.game;if(!NET.many()||S.goal==='free'||S.won||S.dead)return;
 if(!g.won){if(S.goal==='rich'&&S.day>g.rules.days&&S.day===g.day){const l=g.players.map(p=>({id:p.id,s:NET.status[p.id]}));if(l.every(x=>x.s?.score&&(x.s.score.day>=S.day||Date.now()+NET.skew-x.s.seen>300000)))NET.call('won',{who:l.sort((a,b)=>b.s.score.worth-a.s.score.worth)[0].id}).catch(()=>{})}return}
 if(g.won.by===NET.me)S.won=1;else{S.won=2;S.wonBy=nameOf(g.won.by)}if(U.sheet)U.goal=1;else sheet('goalend')}

/* saving and checking in */
let dirty=1,pushing=null,lastPush=0;
const packed = () => {const {pay,...u}=U;return {S,U:u,D}}, noClock = x => JSON.stringify(x,(k,v)=>k==='left'?0:v);
const score = () => ({name:S.name,worth:Math.round(worth()),job:S.jail?'In jail':S.dead?'Dead':S.job||'',jobId:S.job?S.ji:-1,power:stage(),danger:S.danger,serum:S.pubser===2?2:S.pubser===1?1:0,out:S.jail||S.dead||S.ended?1:0,day:S.day,pow:myPow(),grd:homeSafe(),stars:S.stars,crm:S.lcr?.t||'',crd:S.lcr?.d||0,plots:[...S.plots.filter(p=>p.own).map(p=>p.i),...offered('plot')],land:[...S.props.map(p=>p.i),...offered('prop')]});
function checkIn(){if(pushing)return pushing;if(!NET.game||!NET.me)return Promise.resolve(false);return pushing=(async()=>{const a={},news=NET.outNews.splice(0,12);let mark='',life='';lastPush=Date.now();
 try{if(NET.on){const p=packed();mark=noClock(p);life=noClock([p.S,p.D]);a.score=score();
  // Looking around the phone without doing anything isn't worth sending the whole save each time
  if(mark!==NET.saved&&(life!==NET.life||Date.now()-NET.lifeT>15000)){a.save={...p,t:Date.now()+NET.skew};keep.set('backup',{id:NET.me,code:NET.game.code,...a.save})}if(news.length)a.news=news;if(NET.many()&&!S.apoc&&S.day===NET.game.day&&NET.game.prices?.day!==S.day)a.prices={day:S.day,px:Object.fromEntries(Object.entries(S.px).map(([k,v])=>[k,v.at(-1)]))}}
  const d=await NET.call('sync',a);if(d.moved){NET.on=0;NET.page='moved';draw();return false}if(a.save){NET.saved=mark;NET.life=life;NET.lifeT=Date.now()}dirty=0;tellTime();if(NET.page==='lobby'){if(NET.game.stage==='play')await enterGame();redraw()}return true}
 catch(e){NET.outNews.unshift(...news);if(e.told&&/over|not in that game|gone/.test(e.message)){NET.on=0;NET.game=null;NET.err=e.message;NET.page='who';keep.set('who',null);await load()}else if(NET.bad===3&&NET.on)banner('party','Can’t reach the city','You can keep playing. It’ll catch up by itself.','open|party'),redraw();return false}
 finally{pushing=null}})()}
if(ONLINE){
 setInterval(()=>{if(document.hidden||!NET.game||NET.page==='moved')return;if(NET.on){S.left=clockLeft();if(!S.left&&NET.game.run&&S.bell!==at()){S.bell=at();if(NET.game.night){banner('news','The sun is coming up',NET.many()?'Tap to vote for the next day':'Tap to start the next day','vote');redraw()}else lastPush=0}tick0()}
  const wait=NET.bad?Math.min(20000,3000*NET.bad):NET.page==='lobby'||NET.many()?(dirty?2500:4000):dirty?3000:15000;if(Date.now()-lastPush>wait)checkIn()},1000);
 document.addEventListener('click',()=>{dirty=1});document.addEventListener('change',()=>{dirty=1});document.addEventListener('home-moved',()=>{dirty=1});
 const leaving=()=>{if(!NET.on||!NET.game)return;const p=packed();if(noClock(p)===NET.saved)return;const save={...p,t:Date.now()+NET.skew};keep.set('backup',{id:NET.me,code:NET.game.code,...save});const b=JSON.stringify({op:'sync',id:NET.me,code:NET.game.code,round:NET.game.round||0,device:NET.device,score:score(),save});if(b.length<60000)fetch('/api',{method:'POST',headers:{'content-type':'application/json'},body:b,keepalive:true}).catch(()=>{})};
 addEventListener('pagehide',leaving);document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving();else if(NET.game){lastPush=0;dirty=1}})}

/* New versions. A phone can keep the game open for days, and then it would keep playing by the old rules. So it looks for a new version
   now and then, and opens it when you come back to the phone or haven't touched it for a while, never in the middle of something. */
const APPJS = /made\/app\.\w+\.js/, appJs = document.querySelector('script[src*="made/app."]')?.src.match(APPJS)?.[0]||'';
let newJs='',lookedT=Date.now(),tapT=0,swapping=0;
const quiet = () => !document.hidden&&!U.sheet&&!S.must&&!typing()&&!NET.busy&&!NET.bad&&NET.page!=='life'&&!(NET.on&&(fighting()||S.dead));
async function lookNew(){if(!appJs||newJs||Date.now()-lookedT<60000)return;lookedT=Date.now();
 // If the last try didn't help, the new page isn't everywhere yet. Reloading again would only go in circles
 try{const r=await fetch('/',{cache:'no-store'}),n=r.ok&&(await r.text()).match(APPJS)?.[0];if(n&&n!==appJs&&keep.get('newjs')!==n)newJs=n}catch{}}
async function openNew(){if(!newJs||swapping||!quiet())return;swapping=1;
 try{const was=tapT;if((!NET.game||await checkIn())&&quiet()&&tapT===was){keep.set('newjs',newJs);location.reload()}}finally{swapping=0}}
if(ONLINE&&appJs){document.addEventListener('pointerdown',()=>{tapT=Date.now()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)lookNew().then(openNew)});
 setInterval(()=>{if(document.hidden)return;if(Date.now()-lookedT>600000)lookNew();if(Date.now()-tapT>20000)openNew()},5000)}

/* things you tap in the game that belong to the whole party */
const cast = force => {if(NET.voting)return;NET.voting=1;const was=dn(),k=at();S.votes=1;U.sheet=null;draw();checkIn().then(()=>NET.call('vote',{at:k,force:force?1:0})).then(()=>{if(at()===k&&NET.many())banner('party','You voted to skip the '+was,'Waiting for '+waitNames(),'open|party')}).catch(e=>{S.votes=0;sheet('say','That didn’t work',e.message)}).finally(()=>{NET.voting=0;draw()})};
const waitNames = () => NET.waiting.filter(i=>i!==NET.me).map(nameOf).join(' and ')||'the others';
if(ONLINE)Object.assign(A,{
 vote(){if(S.votes&&NET.many())return open2('party');if(fighting())return inCrime()?sheet('say','You’re in the middle of a crime','Finish it first.'):sheet('say','You’re in a fight','Finish it first.');if(S.apoc&&S.night&&!S.apoc.slept&&!S.jail){U.lock=0;U.app=null;return sheet(S.apoc.hitd&&killN()?'adeath':'anight')}if(S.night&&!S.apoc&&!S.jail&&!hasPlace(S)&&S.rough!==S.day)return sheet('rough');if(forgotWork())return sheet('skipwork');cast()},
 skip(){A.vote()},skipday(){if(S.day<NET.game.day){if(S.apoc)S.apoc.slept=1;step();return}cast()},skipall(){cast(1)},
 unvote(){NET.call('unvote').catch(()=>{})},
 clk(){NET.call('run',{on:NET.game.run?0:1}).catch(()=>{})},
 serve(){if(NET.many())return A.vote();const n=S.jail;NET.call('jump',{days:n},()=>{S.day=NET.game.day-1;S.stars=0;S.jail=0;S.job=null;S.ji=-1;S.pay=0;S.night=0;if(S.apoc)S.apoc.slept=1;const t=seizeHot()+freed();morning();U.sheet=null;sheet('say','You’re out',`${pl(n,'day')} gone. Your job didn’t wait for you.${t}`)}).then(draw).catch(e=>{sheet('say','That didn’t work',e.message);draw()})},
 demo(){open2('party')},reset(){if(S.dead)newLife();else sheet('again')},
 rough1(v){v=val(v);S.rough=S.day;if(v>=4){sheet('say','Nobody saw you',`You rolled a ${v}. You slept behind some boxes and left before anyone was up.`,'Next morning','skipday');return}
  if(v>1){S.hp=Math.max(10,S.hp-10);sheet('say','You were thrown out',`You rolled a ${v}. You spent the rest of the night outside and lost 10 health.`,'Next morning','skipday');return}
  startCase({role:'accused',title:'Trespassing',vs:'Lego City Police',ev:[['Caught in the act',3]],jail:2});sheet('say','You were caught',`You rolled a 1. The owner called the police, and you have to go to court.`,'Next morning','skipday')},
 sendto(id){D.st=id;D.sm=0;D.sw='';sheet('send')},st(id){D.st=id},
 sendgo(){const n=Math.max(0,Math.floor(+D.sm||0)),say=clean(D.sw);if(!n&&!say)return;if(n>S.bank||n&&S.frozen)return sheet('say','You can’t send that much',S.frozen?'Your account is frozen.':'You have '+usd(S.bank)+' in the bank.');const to=D.st;if(NET.sending)return;NET.sending=1;NET.call('send',{to,amt:n,say,gift:uid()}).then(()=>{if(n)tx('Sent to '+nameOf(to),-n);D.sw='';D.sm=0;dirty=1;sheet('say','Sent',`${esc(nameOf(to))} gets it in a few seconds.`)}).catch(e=>sheet('say','That didn’t send',e.message)).finally(()=>{NET.sending=0;draw()})},
 nrule(k,v){const n=/^\d+$/.test(v)?+v:v;NET.game.rules[k]=n;NET.call('rules',{rules:{[k]:n}}).then(draw).catch(e=>{NET.err=e.message;draw()})},
 mode(m){if(leader())A.nrule('mode',m)},
 // accounts and parties
 nadd(){go(async()=>{const d=await NET.call('addPerson',{name:D.nn});D.nn='';await choose(d.id)})},nwho(id){go(()=>choose(id))},ndel(id){D.del=D.del===id?null:id},ndelgo(id){go(async()=>{const m=NET.me;NET.me=null;await NET.call('removePerson',{id});NET.me=m;D.del=null})},nedit(){D.edit=D.edit?0:1;D.del=null},
 nback(){go(async()=>{if(NET.on){dirty=1;await checkIn()}NET.on=0;NET.game=null;NET.me=null;keep.set('who',null);await load()})},nload(){go(load)},
 nnew(){go(async()=>{await NET.call('newGame',{rules:keep.get('rules')||{}});NET.page='lobby'})},njoin(){go(async()=>{await NET.call('join',{code:D.jc});D.jc='';await NET.call('open');await enterGame()})},
 nstart(){go(async()=>{keep.set('rules',NET.game.rules);await NET.call('start');await enterGame()})},
 nleave(){go(async()=>{const c=NET.game;await NET.call('leave');NET.on=0;NET.game=null;NET.page='home';U.sheet=null;keep.set('backup',null)})},
 nagain(){if(!D.rs){D.rs=1;D.dz=0}else A.nrestart()},nrestart(){U.sheet=null;go(async()=>{await keepOld('restart',packed());await NET.call('restart')})},
 nkick(who){go(async()=>{await NET.call('kick',{who});dirty=1;lastPush=0;U.sheet=null})},
 nhere(){go(()=>choose(NET.me))},
 // your new life
 nsk(k,n){const v=(D.sk[k]||0)+ +n;if(v<0||v>5||+n>0&&ptsLeft()<=0)return;D.sk[k]=v},nshop(i){i=+i;const on=D.shop.includes(i);if(!on&&EXTRAS[i][0]>0&&ptsLeft()<EXTRAS[i][0])return;const next=on?D.shop.filter(x=>x!==i):[...D.shop.filter(x=>!(EXTRAS[i][4]&&EXTRAS[x][4]===EXTRAS[i][4])),i],was=D.shop;D.shop=next;if(ptsLeft()<0)D.shop=was},
 nlife(){if(!clean(D.ln1)){NET.err='Give your minifigure a name first.';return}const o=oldLife;if(o?.k!==NET.me+NET.game.code||NET.many())return live1();go(async()=>{await tryKeep('life',{S:o.S,U:{lock:0},D:{}});if(NET.page==='life'){live1();undoTip()}})},
 nold(){const o=oldLife;if(o?.k!==NET.me+NET.game.code)return;oldLife=null;S=o.S;U={lock:0};D={};NET.err='';NET.on=1;NET.page=null;step()},
 nundo(){rewindTo('undo')},
 ncopies(){go(async()=>{D.cps=(await NET.call('copies')).days;D.cp=D.cg=D.rw=0;D.cc='';sheet('copies')})},ncp(d){D.cp=+d;D.rw=0},ncg(){D.cg=D.cg?0:1;D.rw=0},nrwask(){D.rw=1},nrewind(){rewindTo('rewind',{day:D.cp})},nrescue(){rewindTo('rescue',{day:D.cp,pass:D.cc})}});
/* Playing alone, a life that's about to end for good is kept until the next morning, in case it was the wrong button */
const keepOld = async (why,p) => {if(!NET.many())await NET.call('keep',{why,save:{...p,t:Date.now()+NET.skew}})};
// Without internet the game goes on, just without a copy
const tryKeep = (why,p) => Promise.race([keepOld(why,p),new Promise(r=>setTimeout(r,4000))]).catch(()=>{});
const rewindTo = (op,x) => go(async()=>{if(pushing)await pushing;NET.on=0;NET.page='load';let d;try{d=await NET.call(op,{...x,revd:S.revd?1:0})}catch(e){NET.on=1;NET.page=null;throw e}oldLife=null;keep.set('backup',null);U={lock:0};await enterGame(d.save);U.sheet=null});
if(ONLINE){const heir0=A.heir;A.heir=()=>{if(!heirs()[0]||NET.many())return heir0();go(async()=>{await tryKeep('heir',packed());if(S.dead){heir0();undoTip()}})}}
const undoTip = () => {if(NET.game.undo)banner('party','Wrong button?','Tap to undo it','sheet|undo')};
const UNDO = {heir:'You carried on as your child',life:'You started a new life',restart:'You restarted the game'};
const undoBox = () => {const u=NET.game.undo;return u&&!NET.many()?sec('Wrong button?',card(`<p>${UNDO[u.why]}. If you didn’t mean to, you can go back to right before that until the next morning.</p>${btn('Undo it','sheet|undo','w')}`)):''};
SH.undo = () => `<h2>Undo it?</h2><p>You go back to right before you tapped. Everything since then is gone. You can only do this once a day.</p>${btn('Go back','nundo','r')}${btn('Stay here','close','yl')}`;
SH.copies = () => {const l=D.cps||[],g=NET.game,code=g.rwd||D.cg;return `<h2>Go back in time</h2><p>${code?(g.rwd?'You already used your one rewind in this game. ':'')+'If something in the game broke, tell Claude. It can give you a code that takes you back.':'Once per game, you can go back to one of your last 5 mornings, for any reason. Everything after that morning is gone, good or bad.'}</p>${l.length?l.map(d=>opt(D.cp===d,'ncp|'+d,'The morning of day '+d,d===g.day?'Today':pl(g.day-d,'day')+' ago')).join(''):sm('No saved mornings yet. The first one is saved the next time you play in the daytime.')}${!D.cp?'':code?`<p>Tell Claude what broke and give it this number: <b>${g.code}-${D.cp}-${g.round||0}</b></p><label for="cc">The code you got back</label><input id="cc" type="text" maxlength="10" autocomplete="off" autocapitalize="characters" value="${esc(D.cc||'')}" data-d="cc">${btn('Go back to that morning','nrescue','r')}`:sm('Set your real cash to what the game says after you go back.')+(D.rw?btn('Yes, use my one rewind','nrewind','r'):btn('Go back to day '+D.cp,'nrwask','b'))}${g.rwd||!l.length?'':btn(D.cg?'Use my one rewind instead':'Something broke instead','ncg','w')}${btn('Close','close','w')}`};

/* sheets */
SH.rough = () => `<h2>You have nowhere to sleep</h2><p>Put your minifigure somewhere nobody will look, then roll.</p><div class="odds"><div><b>3 in 6</b>Nobody sees you</div><div><b>2 in 6</b>You’re thrown out</div><div><b>1 in 6</b>You go to court</div></div>${dice('rough1',3)}`;
SH.again = () => `<h2>Start over?</h2><p>You can live a new life in the same city, starting today. Everything you have now is gone.</p>${btn('Start a new life','againgo','r')}${restartBtn()}${btn('Keep playing','close','yl')}`;A.againgo = () => {U.sheet=null;newLife()};
SH.restart = () => `<h2>Restart this game?</h2><p>The city goes back to day 1 with the same ${NET.many()?'party':'player'} and the same rules. ${NET.many()?'Everybody starts':'You start'} again with the same name and starting picks.</p><p>Money, jobs, companies and everything else from this game are deleted. ${NET.many()||NET.game.undid===NET.game.day?'You can’t undo it.':'You can undo it in the Party app until the next morning.'}</p>${S.start?'':sm('This game is from before the phone wrote down starting picks, so you’ll check your skill points once.')}${btn('Restart from day 1','nrestart','r')}${btn('Keep playing','close','yl')}`;
const restartBtn = () => NET.on&&leader()?btn('Restart from day 1','sheet|restart','w'):'';
// On the screens where a sheet can't open, you tap twice instead.
const againBtn = () => leader()?btn(D.rs?NET.many()?'Yes, restart for everybody':'Yes, delete this game and restart':'Restart from day 1','nagain',D.rs?'r':'w'):'';
SH.leave = () => `<h2>Leave the game?</h2><p>${NET.many()?'Your life in this city is deleted. The others keep playing.':'This game and everything in it is deleted.'} You can’t undo it.</p>${btn('Leave and delete','nleave','r')}${btn('Stay','close','yl')}`;
SH.kick = id => `<h2>Remove ${esc(nameOf(id))}?</h2><p>Their life in this city is deleted. You can’t undo it.</p>${btn('Remove them','nkick|'+id,'r')}${btn('Keep them','close','yl')}`;
SH.send = () => {const l=them();if(!l.some(p=>p.id===D.st))D.st=l[0]?.id;D.sm??=0;return `<h2>Send money or a message</h2>${l.length>1?l.map(p=>opt(D.st===p.id,'st|'+p.id,esc(p.name))).join(''):`<p>To ${esc(nameOf(D.st))}. You have ${usd(S.bank)} in the bank.</p>`}<label for="sm">How much?</label>${num('sm',50,'snd','Amount to send')}<div id="lv-snd" hidden></div><label for="sw">Say something</label><input id="sw" type="text" maxlength="300" value="${esc(D.sw||'')}" data-d="sw">${btn(NET.sending?'Sending':'Send','sendgo','b',NET.sending)}${sm('To hand over real pieces, just do it at the table.')}`};LIVE.snd = () => '';

/* getting better at things: every session takes some of the day, and you can do as many as you have time for */
// Sessions of practice for a level, and seconds each one takes. Anything not listed is 1 session of 2 minutes
const LESSON = {Hardworking:3,Social:3,Pet:2,Cooking:2,Farming:2}, SESS = {Social:60,Athleticism:60,Photography:60};
// Sessions at the library for a level, for the skills it teaches. NOPRAC skills have no practice of their own
const LIB = {Intelligence:3,Debate:2,Farming:1,Flying:2,Hardworking:2,Medical:2,'Money managing':2,Pet:2,Technology:2}, STUDY = 120, NOPRAC = ['Intelligence','Debate','Medical','Flying'];
// Who you hire to teach you, and what the first level costs. Level 2 costs twice that, level 3 three times, and so on
const COACH = {Debate:['Lawyer',550],Medical:['Doctor',1050],Technology:['Hacker',650],Intelligence:['Tutor',500],Flying:['Pilot',350],Pet:['Pet trainer',350],'Money managing':['Accountant',300],Cooking:['Chef',150],Farming:['Farmer',150]};
const coachOf = k => COACH[k]||['Skill coach',350], coachFee = k => coachOf(k)[1]*(S.skills[k]+1), coachT = k => Math.min(60,sessT(k)*lesN(k)/2);
const lesN = k => LESSON[k]||(NOPRAC.includes(k)?LIB[k]:1), sessT = k => SESS[k]||120, mins = s => s<60?s+' seconds':pl(s/60,'minute');
// Progress is counted in practice sessions, so practice and the library add up to the same level
const lesD = k => S.les?.[k]||0, sessLeft = (k,lib) => Math.max(1,Math.ceil(lib?LIB[k]*(1-lesD(k)/lesN(k)):lesN(k)-lesD(k)));
const HANGAT = Object.keys(BLD).filter(b=>BLD[b].do.some(d=>d[1]==='hang'));
// Why you can't spend t seconds on a skill right now. In a party the clock can't skip, so the phone waits until the last session is really over
const busyFor = () => NET.many()?Math.max(0,Math.ceil(((S.busyT||0)-Date.now())/1000)):0;
const noLearn = (k,t) => {const w=busyFor();return S.skills[k]>=16?'You can’t get any better than this.':!S.food?'You’re too hungry to learn anything.':w>0?`You’re still busy for ${mmss(w)}.`:S.left<t?`There’s only ${mmss(S.left)} left of the ${dn()}, and this takes ${mins(t)}.`:''};
const spendT = t => {if(NET.many())S.busyT=Date.now()+t*1000;passT(t)};
if(ONLINE){
 const lvl0=A.lvl, where = t => NET.many()?`Leave your minifigure there for ${mins(t)}. The clock is shared, so it won’t skip ahead.`:`The clock skips ahead ${mins(t)}.`;
 const way = (t,s,k,secs,label,a,c) => {const no=noLearn(k,secs);return card(`<b class="q">${t}</b><p>${s}</p>${no?sm(no):btn(label,a,c)}`)};
 SH.train = k => {const c=trainFee(k),t=sessT(k),h=coachOf(k),head=`<h2>Work on ${k}</h2><p>You’re at level ${S.skills[k]}.${lesD(k)?' You’re part of the way to the next one.':''}</p>`;
  if(S.skills[k]>=16)return head+`<p class="warn in">${noLearn(k,0)}</p>`;
  return head+(k==='Social'?card(`<b class="q">Spend time with people</b><p>${mins(t)} each time. ${pl(sessLeft(k),'more time')} for a level.</p>`+box(HANGAT.map(b=>row(nm(b),areaOf(b),'',`at|${b}|hang`)).join(''))):NOPRAC.includes(k)?'':way('Practice',`${HOW[k]}. ${pl(sessLeft(k),'more session')} for a level.`,k,t,`Practice for ${mins(t)}`+(c?', '+usd(c):''),`lvl|${k}|${c}`,'g'))+
   (LIB[k]?way('Study at the library',`${pl(sessLeft(k,1),'more session')} for a level.`,k,STUDY,`Study for ${mins(STUDY)}`,`at|books|studyk~${k}`,'b'):'')+
   way(`Hire ${an(h[0].toLowerCase())}`,`They teach you a whole level in ${mins(coachT(k))}. It costs more the better you get.`,k,coachT(k),`Hire them, ${usd(coachFee(k))}`,'coach|'+k,'yl')};
 A.lvl = (k,c,lib) => {const n=lesN(k),t=lib?STUDY:sessT(k);if(noLearn(k,t))return;const f=()=>{S.les??={};S.les[k]=lesD(k)+(lib?n/LIB[k]:1);spendT(t);if(S.les[k]<n){U.sheet=null;return banner('me',`${k}: ${pl(sessLeft(k,lib),'more session')} for a level`,'Nice work','skill|'+k)}S.les[k]-=n;lvl0(k,0)};+c?pay(+c,k+' training',f):f()};
 A.coach = k => {const h=coachOf(k);if(noLearn(k,coachT(k)))return;pay(coachFee(k),h[0]+' to teach you '+k,()=>{spendT(coachT(k));lvl0(k,0)})};
 A.hang = () => sheet('hang');SH.hang = () => {const t=sessT('Social'),no=noLearn('Social',t);return `<h2>Hang out at ${nm(S.at)}</h2><p>Put your minifigure next to other people. ${where(t)}</p>${kv('Your Social','Level '+S.skills.Social)}${kv('Until the next level',pl(sessLeft('Social'),'more time'))}${no?`<p class="warn in">${no}</p>`:btn('Spend some time here','lvl|Social|0','g')}`};
 A.study = () => {D.st='';sheet('study')};A.studyk = k => {D.st=k;sheet('study')};A.stpick = k => {D.st=k};
 SH.study = () => {const k=D.st,any=Object.keys(LIB).find(s=>S.skills[s]<16),no=any?noLearn(k&&S.skills[k]<16?k:any,STUDY):'You’ve read every book here.';
  return `<h2>What do you want to study?</h2><p>Pick a subject, then put your minifigure in a reading spot. ${where(STUDY)}</p>${no?`<p class="warn in">${no}</p>`:''}${Object.keys(LIB).map(s=>opt(k===s,'stpick|'+s,s,'Level '+S.skills[s],S.skills[s]>=16?'Finished':pl(sessLeft(s,1),'session')+(lesD(s)?' left':''),S.skills[s]>=16)).join('')}${no?'':btn(k?`Study ${k} for ${mins(STUDY)}`:'Pick a subject first',k?`lvl|${k}|0|1`:'','g',!k)}`}}

/* the Party app */
const secs = n => n<90?'Here now':n<3600?`Away for ${pl(Math.round(n/60),'minute')}`:'Away';
const RULES = [
 ['mode','Difficulty',Object.entries(MODES).map(([k,v])=>[k,v.n]),1],
 ['goal','How to win',Object.entries(GOALS).map(([k,v])=>[k,v.n,v.t])],
 ['days','How many days?',[[10,'10'],[50,'50'],[100,'100']],0,'',[5,1000,5]],
 ['cash','Starting cash',[[0,'$0'],[300,'$300'],[1000,'$1,000'],[10000,'$10,000']],0,'',[0,1000000,50]],
 ['points','Starting skill points',[[10,'10'],[15,'15'],[20,'20']],0,'',[0,100,1]],
 ['track','Hard track',[['normal','Off'],['hard','On']],0,'Half pay and double food prices for the first 10 days, hard loans and hard property.'],
 ['biz','Start with a business',[[0,'No'],[1,'Yes']],0,'A small cleaning company and its license.'],
 ['heroes','Heroes and villains',[[1,'On'],[0,'Off']]],
 ['power','Starting powers',[['none','None'],['random','Random'],['c','Random, Class C only'],['pick','Everybody picks']]],
 ['alerts','Villain alerts',[[1,'On'],[0,'Off']],1],
 ['stark','Tony Stark',[['before','Before Iron Man'],['after','After Iron Man']]],
 ['ends','Apocalypses',[['off','Off'],['rare','Rare'],['normal','Normal'],['common','Common'],['once','One, on a random day']],1,'Rare at first. The more powerful people get, the more likely one is.'],
 ['after','After an apocalypse',[['go','Keep playing'],['end','The game ends']],1,'If it ends, the survivor who has the most wins.'],
 ['events','Events',[['off','Off'],['fewer','Fewer'],['normal','Normal'],['more','More']],1],
 ['busts','Booms, busts and disasters',[[1,'On'],[0,'Off']],1],
 ['mafia','The two families',[[1,'On'],[0,'Off']],1],
 ['gear','Crime gear',[[1,'You need it'],[0,'Optional']],1,'Optional: nobody minds if you rob a place without a mask.'],
 ['vote','First election',[[60,'Day 60'],[30,'Day 30'],[20,'Day 20'],[10,'Day 10']]],
 ['share','Two people can have the same job',[[1,'Yes'],[0,'No']],1],
 ['loans','Loans',[['normal','Normal'],['hard','Hard']],1,'Hard: interest is doubled and you can borrow half as much.'],
 ['land','Buying property',[['normal','Normal'],['hard','Hard'],['unlimited','Unlimited']],1,'Hard: 20% down in cash, one building every 5 days, and each one costs upkeep. Unlimited: two people can own the same building.']];
const ruleShown = (k,r) => !(k==='days'&&r.goal!=='rich')&&!(/^(power|alerts)$/.test(k)&&!r.heroes)&&!(k==='after'&&r.ends==='off')&&!(/^(loans|land)$/.test(k)&&r.track==='hard');
const ruleBox = (x,r) => {const [k,t,o,,s,n]=x;return `<div class="rule"><b>${t}</b>${k==='goal'?o.map(v=>opt(r[k]===v[0],`nrule|${k}|${v[0]}`,v[1],v[2])).join(''):`<div class="chips">${o.map(v=>`<button data-a="nrule|${k}|${v[0]}" class="${r[k]===v[0]?'on':''}" aria-pressed="${r[k]===v[0]}">${v[1]}</button>`).join('')}</div>`}${n?`<input id="ru-${k}" type="number" inputmode="numeric" min="${n[0]}" max="${n[1]}" step="${n[2]}" value="${r[k]}" data-rule="${k}" aria-label="${t}, any number">`:''}${s?sm(s):''}</div>`};
if(ONLINE)document.addEventListener('change',e=>{const k=e.target.dataset.rule,x=k&&RULES.find(x=>x[0]===k);if(x){A.nrule(k,String(cl(Math.round(+e.target.value||0),x[5][0],x[5][1])));draw()}});
const ruleSay = r => list(RULES.filter(x=>ruleShown(x[0],r)).map(([k,t,o])=>row(t,'',o.find(v=>v[0]===r[k])?.[1]??r[k])).join(''));
const chipCode = c => `<div class="code" aria-label="Party code ${c}">${[...c].map(l=>`<span>${l}</span>`).join('')}</div>`;
if(ONLINE){V.party = () => {const g=NET.game,now=Date.now()+NET.skew,left=NET.waiting.filter(i=>i!==NET.me),gone=left.some(i=>now-(NET.status[i]?.seen||0)>30000);
 return hd('party','Party',`<p>Day ${S.day}, ${S.night?'night':'day'}. ${g.run?'':g.hold?'The clock starts when everybody is ready.':'The clock is paused.'}</p>`)+
 (NET.bad>2?'<div class="warn">Can’t reach the city right now. Your phone keeps trying.</div>':'')+undoBox()+
 sec('Everybody',list(g.players.map(p=>{const me=p.id===NET.me,s=NET.status[p.id],c=me?score():s?.score;return row(esc(p.name)+(me?' (you)':''),c?`${esc(c.name)}. ${esc(c.job||'Out of work')}${me?'':'<br>'+secs((now-s.seen)/1000)}`:'Making their minifigure',c?short(c.worth):'',me?'':'sheet|friend|'+p.id)}).join('')))+
 sec('Skip the '+dn(),card((NET.many()?`<p>Everybody has to say yes.${S.votes?` Waiting for ${esc(waitNames())}.`:left.length<g.players.length-1?` ${esc(g.players.filter(p=>p.id!==NET.me&&!left.includes(p.id)).map(p=>p.name).join(' and '))} said yes.`:''}</p>`:'')+(S.votes&&NET.many()?btn('Take back my vote','unvote','w')+(gone&&leader()?btn('Go on without them','skipall','yl'):''):btn(NET.many()?'Vote to skip the '+dn():'Skip the '+dn(),'vote','yl'))+btn(g.run?'Pause the clock':'Start the clock','clk','w')))+
 (NET.many()?sec('',btn('Send money or a message','sheet|send','b')):'')+
 sec('Your goal',goalView())+
 sec('Play together',card(`${chipCode(g.code)}<p>On another phone, pick a name and type this code.</p>`))+
 sec('Rules',leader()?card(RULES.filter(x=>x[3]).map(x=>ruleBox(x,g.rules)).join('')+sm('You’re the leader, so you can still change these. The rest was set at the start.')):ruleSay(g.rules)+sm(esc(nameOf(g.leader))+' picks the rules.'))+
 sec('',btn('Switch player','nback','w')+(NET.many()?'':btn('Go back in time','ncopies','w'))+restartBtn()+btn('Leave the game','sheet|leave','w'))};
 SH.friend = id => {const s=NET.status[id]?.score,own=(s?.land||[]).map(i=>MKT[i]?.[0]).filter(Boolean);return `<h2>${esc(nameOf(id))}</h2>${s?`<p>Playing as ${esc(s.name)}.</p>${kv('Work',esc(s.job||'Out of work'))}${kv('Worth',short(s.worth))}${kv('Buildings',own.length?own.map(esc).join(', '):'None')}`:'<p>They haven’t made their minifigure yet.</p>'}${s?btn('Send money or a message','sendto|'+id,'b')+vsRows(id):''}${leader()?btn('Remove from the party','sheet|kick|'+id,'w'):''}`};
 HELP.party=['Party','Everybody in your party, how they’re doing, and the clock you share.\n\nA day is 6 minutes and a night is 3. Skipping needs a yes from everybody. If you play alone, it happens right away.\n\nTo add somebody, give them the four letter code.']}

/* the pages before a game starts */
const EXTRAS = [[2,'Extra cash','Start with $350 more.'],[3,'Perfect genes','You never get sick from food.'],[3,'Prepper','Start with 10 days of food. The first 3 nights of an apocalypse are safer.'],[4,'Street smart','Start at Criminalism level 1, and know what the old castle really is.'],[4,'Extra Hard Worker','Every promotion comes a day sooner.'],[3,'Friendly person','Everybody you meet likes you from the start.'],[3,'Brother or sister','You can use their van every other day.'],[8,'Null Event','Cancel one event, after you see what it is.'],[4,'Police family','They make one small case against you go away.'],[6,'Strange birthmark','When you get a random power, you roll twice and keep the better one.'],[5,'Generous parents','A free place to stay and a job at the bookstore.','','home'],[7,'Rich grandfather','A free place to stay, a job at the ranch, more food, and coffee every morning.','','home'],[10,'Celebrity parent','They died, and everybody knows your face. Sometimes somebody follows you.'],[-5,'No one likes you','You get 5 more points. People don’t like you for the first 5 days. It wears off over the next 2.']];
const ptsLeft = () => NET.game.rules.points-sum(Object.values(D.sk||{}),x=>x)-sum(D.shop||[],i=>EXTRAS[i][0]);
const errBox = () => NET.err?`<div class="warn red" role="alert">${esc(NET.err)}</div>`:'';
const top1 = (t,p,back) => `<header class="hd" style="background:#c4160d"><div class="top">${back?`<button class="ib" data-a="${back}" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg></button>`:'<span style="width:8px"></span>'}<h2>${t}</h2></div><p>${p}</p></header>`;
const PAGE = {
 load:()=>`<div class="full lock" style="background-image:url(img/main.webp)"><span class="in"><b class="t" style="font-size:44px">Lego City</b><span class="sp"></span>${NET.err?`${errBox()}${btn('Try again','nload','yl')}`:'<span class="un">Turning on your phone</span>'}</span></div>`,
 who:()=>top1('Who’s playing?','Pick your name, or add a new one.')+errBox()+(NET.people.length?sec('',list(NET.people.map(p=>D.edit&&!p.game?`<div class="row"><span class="g"><b>${esc(p.name)}</b></span>${D.del===p.id?`<button class="pill" style="background:#c4160d;color:#fff" data-a="ndelgo|${p.id}">Yes, delete</button>`:`<button class="pill" data-a="ndel|${p.id}">Delete</button>`}</div>`:row(esc(p.name),p.game?'In a game':'',p.game&&D.edit?'':'',D.edit?'':'nwho|'+p.id)).join(''))+(NET.people.some(p=>!p.game)?`<button class="lnk" data-a="nedit">${D.edit?'Done':'Delete a name'}</button>`:'')):'')+
  sec(NET.people.length?'New here?':'',card(`<label for="nn" style="margin-top:0">Your name</label><input id="nn" type="text" maxlength="22" autocomplete="off" value="${esc(D.nn||'')}" data-d="nn">${btn('Add my name','nadd','b',NET.busy)}`)),
 home:()=>top1('Hi, '+esc(NET.people.find(p=>p.id===NET.me)?.name||''),'You’re not in a game yet.','nback')+errBox()+sec('Start a game',card(`<p>You pick the rules. Play alone, or give the others your code.</p>${btn('New game','nnew','yl',NET.busy)}`))+sec('Join a party',card(`<label for="jc" style="margin-top:0">Party code</label><input id="jc" type="text" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" class="jc" value="${esc(D.jc||'')}" data-d="jc">${btn('Join','njoin','b',NET.busy)}`)),
 lobby:()=>{const g=NET.game,l=leader();return top1(l?'Your new game':'You’re in',l?'Pick the rules, then start.':esc(nameOf(g.leader))+' is picking the rules.','nback')+errBox()+
  sec('Who’s playing',list(g.players.map(p=>row(esc(p.name)+(p.id===NET.me?' (you)':''),p.id===g.leader?'Party leader':'')).join('')))+sec('Bring somebody in',card(`${chipCode(g.code)}<p>On their phone, they pick a name and type this code. You can also do it later.</p>`))+
  (l?sec('Rules',RULES.filter(x=>ruleShown(x[0],g.rules)).map(x=>card(ruleBox(x,g.rules))).join('')):sec('Rules',ruleSay(g.rules)))+
  sec('',(l?btn(g.players.length>1?`Start with ${pl(g.players.length,'player')}`:'Start on my own','nstart','yl',NET.busy):sm('It starts when '+esc(nameOf(g.leader))+' taps start.'))+btn('Leave','nleave','w'))},
 life:()=>{const left=ptsLeft();return top1('Your minifigure','Find a minifigure to be you. This is where their life begins.')+errBox()+(oldLife?.k===NET.me+NET.game.code?sec('',btn('Never mind, go back','nold','w')):'')+(D.old?`<div class="warn">${D.old===2?'Your game is back on day 1. Your skill points are filled in from the old game. Check them, and pick your skill shop extras again if any are missing.':'Your game is back on day 1. The old game didn’t write down your starting skill points, so pick them again. Next time it will remember.'}</div>`:'')+sec('',card(`<label for="ln1" style="margin-top:0">Their name</label><input id="ln1" type="text" maxlength="22" autocomplete="off" value="${esc(D.ln1||'')}" data-d="ln1">${D.ava?`<div class="pf" style="margin-top:12px">${face({ph:D.ava},'xl')}</div>`:''}${camBtn('new',D.ava?'Take another picture':'Take their picture')}`))+
  `<div class="ptl"><b>${left}</b> skill ${left===1?'point':'points'} left</div>`+
  sec('What are they good at?',sm('Up to 5 points in one skill.')+list(Object.keys(SKILLS).map(k=>`<div class="row"><span class="g"><b>${k}</b></span><span class="stp"><button data-a="nsk|${k}|-1" aria-label="Less ${k}" ${D.sk[k]?'':'disabled'}>−</button><i>${D.sk[k]||0}</i><button data-a="nsk|${k}|1" aria-label="More ${k}" ${left>0&&(D.sk[k]||0)<5?'':'disabled'}>+</button></span></div>`).join('')))+
  sec('Skill shop',card(EXTRAS.map((x,i)=>opt(D.shop.includes(i),'nshop|'+i,x[1],x[2],x[0]>0?pl(x[0],'point'):'+5 points',!D.shop.includes(i)&&x[0]>left)).join('')))+
  sec('',(left>0?sm(`You still have ${pl(left,'point')}. You can’t spend them later.`):'')+btn(`Start day ${NET.game.day}`,'nlife','yl')+btn('Leave the game','nleave','w'))},
 moved:()=>`<div class="full jail"><div><h2 style="font-size:29px">Open on another phone</h2><p style="margin:8px 0 6px">${esc(NET.people.find(p=>p.id===NET.me)?.name||'This player')} is being played on another phone now.</p>${btn('Play here instead','nhere','yl')}${btn('Switch player','nback','w')}</div></div>`};
let pageWas='';
NET.draw = () => {const s=$('screen'),v=s.querySelector('.view'),y=v&&pageWas===NET.page?v.scrollTop:0,f=document.activeElement,fi=f?.id,fa=f?.dataset?.a,full=/^(load|moved)$/.test(NET.page),h=PAGE[NET.page]();s.innerHTML=full?h:`<div class="view">${h}</div>`;const n=s.querySelector('.view');if(n)n.scrollTop=y;pageWas=NET.page;const e=fi&&$(fi)||fa&&[...s.querySelectorAll('[data-a]')].find(e=>e.dataset.a===fa);if(e)e.focus({preventScroll:true})};

/* getting in and out */
async function load(){NET.page=NET.page||'load';await NET.call('people');const w=keep.get('who');if(w&&NET.people.some(p=>p.id===w))return choose(w,1);NET.me=null;NET.game=null;NET.page='who'}
async function choose(id,known){NET.me=id;keep.set('who',id);NET.game=null;NET.on=0;U.sheet=null;if(!known)await NET.call('people');const p=NET.people.find(p=>p.id===id);if(!p){NET.page='who';NET.me=null;throw Object.assign(new Error('That name is gone.'),{told:1})}
 if(!p.game){NET.page='home';return}NET.at=0;const d=await NET.call('open',{code:p.game});await enterGame(d.save)}
async function enterGame(save){const g=NET.game;if(g.stage==='lobby'){NET.page='lobby';return}
 const b=keep.get('backup');if(b&&b.id===NET.me&&b.code===g.code&&(!save||b.t>save.t))save=b;
 if(!save?.S?.cos)return startLife();
 if((save.S.round||0)!==(g.round||0))return dayOne(save.S);
 S=link(Object.assign(fresh(),save.S));U={...save.U,sheet:save.U?.sheet?.[0]==='pay'?null:save.U?.sheet};D=save.D||{};ban=null;if(!has('property'))S.apps.push('property');if(!has('food'))S.apps.push('food');NET.saved='';dirty=1;NET.page=null;NET.on=1;lastPush=0;desk();dvFix();skipOwed();step();draw()}
// A new life in the same game: what was still on its way goes out, and things people offered the old you go back to them
let oldLife=null;
const newLife = () => {oldLife={S,k:NET.me+NET.game.code};startLife()};
const settleLife = () => {const o=oldLife;oldLife=null;if(o?.k!==NET.me+NET.game.code)return;S.gotg=o.S.gotg||[];S.outq=o.S.outq||[];if((o.S.round||0)===(S.round||0))S.revd=o.S.revd||0;(o.S.voff||[]).forEach(giveBack);flushQ()};
function startLife(){NET.on=0;NET.page='life';D={sk:{},shop:[],ln1:NET.people.find(p=>p.id===NET.me)?.name||''};U={lock:0};draw()}
// The party leader restarted the game: the same person begins again on day 1.
function dayOne(o){const by=leader()?'':nameOf(NET.game.leader);NET.outNews=[];S=link(fresh());startLife();
 if(o.start){const {name,ava,sk,shop}=o.start;D={ln1:name,ava:o.gen>1?ava:o.ava||ava,sk:{...sk},shop:shop.map(n=>EXTRAS.findIndex(x=>x[1]===n)).filter(i=>i>=0)};live1();banner('party',by?esc(by)+' restarted the game':'You’re back on day 1',NET.game.undo?'Tap if you didn’t mean to':'Everything starts over',NET.game.undo?'sheet|undo':'open|party');return draw()}
 // Games from before starting picks were saved: fill in what can be told from the save, and let them check it.
 const x=o.extra||{};if(!(o.gen>1)){D.ln1=o.name||D.ln1;D.ava=o.ava||''}
 D.shop=EXTRAS.map((e,i)=>i).filter(i=>({'Perfect genes':o.gene,Prepper:x.prep,'Extra Hard Worker':x.hard,'Friendly person':x.friend,'Brother or sister':x.sib,'Null Event':x.nul,'Police family':x.cop,'Strange birthmark':x.mark,'Rich grandfather':x.cof,'Celebrity parent':x.star})[EXTRAS[i][1]]);
 D.sk={...o.skills};D.old=2;if(o.gen>1||Object.values(D.sk).some(v=>v>5)||ptsLeft()<0){D.sk={};D.old=1}if(ptsLeft()<0)D.shop=[];draw()}
function live1(){const g=NET.game,r=g.rules,has1=n=>D.shop.some(i=>EXTRAS[i][1]===n),name=clean(D.ln1).slice(0,22),sk=D.sk,ava=D.ava||'';NET.on=1;NET.err='';
 S=link(fresh());Object.assign(S,{name,ava,day:g.day,night:g.night,bank:0,cashOut:r.cash+(has1('Extra cash')?350:0),sleep:'',at:'bank',job:null,ji:-1,jl:0,jd:0,pay:0,food:has1('Prepper')?10:2,meals:[],tx:[],lastc:0,day0:1,skills:Object.fromEntries(Object.keys(SKILLS).map(k=>[k,sk[k]||0])),mode:r.mode,goal:r.goal,goalN:r.days,heroes:r.heroes,stark:r.stark,apon:r.ends==='off'?0:1,danger:1,newsN:g.news.at(-1)?.n||0,doomed:g.doom?.over?g.doom.id:0,
  news:[...g.news].slice(-6).reverse().map(n=>[n.t,n.s,n.d]).concat([['Election Day is day '+r.vote,`Campaigns open on day ${Math.max(1,r.vote-10)}. Nobody has signed up yet.`,g.day],['Lights seen in the old castle','It has been empty for years, but neighbors say somebody is in there at night.',g.day]]),inbox:[],nid:9,sale:pick(7,MKT.length).filter(i=>!NET.ownerOf(i)),list:[]});
 S.born=g.day;S.round=g.round||0;settleLife();S.start={name,ava,sk:{...sk},shop:D.shop.map(i=>EXTRAS[i][1])};S.extra=Object.fromEntries(Object.entries({hard:'Extra Hard Worker',friend:'Friendly person',sib:'Brother or sister',nul:'Null Event',cop:'Police family',mark:'Strange birthmark',prep:'Prepper',star:'Celebrity parent',cof:'Rich grandfather'}).filter(([,n])=>has1(n)).map(([k])=>[k,1]));mktNow();
 if(has1('Perfect genes'))S.gene=1;if(has1('Street smart')){S.crim=1;S.hideout=1}if(has1('Celebrity parent')){S.fame=35;S.apps.push('fame')}if(has1('No one likes you')){S.love=-35;S.hate=g.day+5}
 const jb=n=>hire(JOBS.findIndex(j=>j.n===n));if(has1('Generous parents')){S.sleep='Your parents’ house';S.slp=0;jb('Bookstore clerk')}if(has1('Rich grandfather')){S.sleep='Your grandfather’s ranch';S.slp=0;S.food+=3;jb('Field worker')}
 if(g.prices)for(const k in S.px)if(g.prices.px[k])S.px[k]=[g.prices.px[k]];
 U={lock:0};D={};ban=null;S.people=[];for(let i=0;i<6;i++)newPerson();newTips();S.race=newRace();S.race.forEach(r=>{r.w=Math.round(rnd(2000,7000))});
 // At least two of today's openings are ones you could get
 const can=JOBS.map((_,i)=>i).filter(i=>!JOBS[i].crim&&!Object.entries(JOBS[i].sk||{}).some(([k,v])=>S.skills[k]<v)&&!JOBS[i].car&&i!==S.ji);S.list=[...new Set([...pick(Math.min(3,can.length),can.length).map(x=>can[x]),...pick(4,JOBS.length).filter(i=>!JOBS[i].crim&&i!==S.ji)])];
 const m=mail('Lego City','inbox','Welcome to the city',`You have ${usd(cash())} in cash. Take it from the bank tray and put it in front of you.\n\n${S.sleep?`You’re staying at ${S.sleep.replace('Your','your')}, for free.`:'You need somewhere to sleep before anybody will hire you. The Boutique Hotel has rooms from $100 a night, and the Property app has homes to rent.'}\n\n${S.job?`You start work as a ${low1(S.job)} today.`:'Then open Jobs and find work.'} The rest is up to you.`,S.sleep?[['Open Jobs','open|jobs']]:[['Go to the hotel','at|hotel|room'],['Find a place to rent','open|property|rent']]);
 NET.saved='';NET.page=null;dirty=1;lastPush=0;keep.set('backup',null);desk();if(r.biz){if(!S.lic.includes('Service'))S.lic.push('Service');if(!has('business'))S.apps.push('business');D.cn=S.name.split(' ').at(-1)+' Cleaning';D.k='clean';D.cf='';S.skills.Organization=Math.max(1,S.skills.Organization);A.found('Service','clean');const c=S.cos.at(-1);if(c){c.p='Top to bottom clean';c.funds=Math.max(c.funds||0,3000);c.live=1}D={}}
 if(r.heroes&&r.power==='random')givePow(rollPow(),'You were born different');else if(r.heroes&&r.power==='c')givePow(mkPow('C',ri(0,POW.C.length-1)),'You were born different');else if(r.heroes&&r.power==='pick'){U.app=null;sheet('pickp')}else{open2('inbox');U.msg=m.id;m.r=1}ban=null;step();draw();checkIn()}
function desk(){$('desk').innerHTML=`<h1>Lego City</h1><p>${NET.game?`Party code ${NET.game.code}`:'Open this page on your phone.'}</p><p class="fine">Your phone is a helper. The game happens on the table.</p>`}
document.addEventListener('lego-photo',e=>{if(NET.page==='life'){D.ava=e.detail;draw()}});
if(ONLINE){keep.set('device',NET.device);NET.page='load';desk();draw();load().catch(e=>{NET.err=e.message}).finally(draw)}
