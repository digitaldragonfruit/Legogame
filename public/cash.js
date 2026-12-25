'use strict';
/* Cash on the table, stolen things, police raids, and seeing the next two days */
// Three piles: clean cash from the bank, hot money, and dirty money. The phone counts them so nobody spends what they don't have.
const cash = () => Math.floor(S.cashOut+S.hot+S.dirty);
// Cash the bank can ask about goes first, so what's left at the end is what you can explain
const spendCash = n => {let d=Math.min(S.dirty,n);S.dirty-=d;n-=d;d=Math.min(S.hot,n);S.hot-=d;n-=d;if(!S.hot)S.hotDays=0;S.cashOut=Math.max(0,S.cashOut-n)};
// Stolen money that cools off stays in the pile. The bank can still ask about it. It doesn't cool while you're in jail
const coolCash = o => {if(S.jail||!(S.hotDays>0)||--S.hotDays||!S.hot)return;const n=S.hot;S.hot=0;S.dirty+=n;o.push([`The ${usd(n)} you stole has cooled off. It’s still in your pile.`])};
const seizeHot = () => {const n=Math.floor(S.hot);S.hot=S.hotDays=0;return n?` The police kept the ${usd(n)} you stole. Put it back in the tray.`:''};
SH.nocash = () => `<h2>That’s more than I counted</h2><p>By my count you have <b>${usd(cash())}</b> in your hand. If your pile says something else, count it and fix my number.</p>${btn('Count my pile','cashfix|dep','b')}${btn('Change the amount','sheet|dep','w')}`;
SH.cashfix = back => {D.cx??=cash();return `<h2>Count your pile</h2><p>By my count you should have <b>${usd(cash())}</b> in your hand. If you traded cash with somebody at the table, fix it here.</p>${pieces(cash())}<label for="cx">What you really have</label>${num('cx',50,'cx','Your cash')}<div class="sm" id="lv-cx">${LIVE.cx()}</div>${btn('That’s right','cashset'+(back?'|'+back:''),'b')}`};
LIVE.cx = () => {const d=(+D.cx||0)-cash();return d>0?`${usd(d)} more. The bank will ask where it came from.`:d<0?`${usd(-d)} less.`:'It matches.'};
A.cashfix = back => {D.cx=cash();sheet('cashfix',back)};
A.cashset = back => {const d=Math.max(0,+D.cx||0)-cash();if(d>0)S.dirty+=d;else if(d<0)spendCash(-d);U.sheet=null;if(back)sheet(back)};

/* stolen things */
const itemsV = () => sum(S.items,i=>i.v), KW = {art:'Art',gun:'Weapon',gem:'Valuables',tech:'Electronics',odd:'Odds and ends'};
const pickItems = (b,val) => {const l=LOOTS[b];if(!l||val<=0)return [];const o=[];let left=val;while(left>val*.12&&o.length<7){const c=l.filter(x=>x[1]<=left*1.35);if(!c.length)break;const x=any(c);o.push({id:++S.nid,n:x[0],v:round5(x[1]*rnd(.85,1.15)),k:x[2],w:x[3]||'',from:nm(b),d:S.day});left-=x[1]}if(!o.length){const x=[...l].sort((a,b)=>a[1]-b[1])[0];o.push({id:++S.nid,n:x[0],v:round5(Math.min(x[1],val*1.4)),k:x[2],w:'',from:nm(b),d:S.day})}return o};
const itemList = l => l.map(i=>low1(i.n)).join(', ');
const dropArm = () => {if(S.arm&&!S.arms.includes(S.arm)&&!lentW(S.arm)&&!S.items.some(i=>i.w===S.arm))S.arm=''};
const itemsBox = () => S.items.length?sec('Things you stole',list(S.items.map(i=>row(i.n,`${KW[i.k]}, from ${i.from}${i.w&&S.arm===i.w?'. <b>You’re carrying it</b>':''}`,usd(i.v),'sheet|item|'+i.id)).join(''))+sm('If the police search your place, anything they find goes to court with you.')):'';
SH.item = id => {const i=S.items.find(i=>i.id==id);if(!i)return '';return `<h2>${i.n}</h2><p>Stolen from ${i.from} on day ${i.d}. Worth about ${usd(i.v)} in a store.</p>${i.w?btn(S.arm===i.w?'Put it away':'Carry it. +'+WEAPONS[i.w][1]+' in a fight','itemarm|'+id,'yl'):''}${btn('Sell it at the hideout, '+usd(i.v*.5),S.hideout?'at|castle|itemsell~'+id:'sheet|nofence','g')}${i.k==='art'?btn('Offer it to a collector at the hotel, '+usd(i.v*.8),'at|hotel|sheet~collect~'+id,'b'):''}${btn('Throw it in the river','itemdrop|'+id,'w')}`};
SH.nofence = () => `<h2>You don’t know who buys this</h2><p>Somewhere in this city, somebody does. Look around the map at night.</p>${btn('OK','close','yl')}`;
SH.collect = id => {const i=S.items.find(i=>i.id==id);if(!i)return '';return `<h2>“May I hold it?”</h2><p>A person in white gloves will pay ${usd(i.v*.8)} for the ${low1(i.n)}. They could be anybody.</p><p style="margin-top:8px"><b>On a 1${M().c>0?' or 2':''}, they’re an undercover officer.</b></p>${dice('collectgo|'+id,M().c>0?2:1)}`};
const takeItem = id => {const i=S.items.find(i=>i.id==id);S.items=S.items.filter(x=>x!==i);dropArm();return i};
A.itemarm = id => {const i=S.items.find(i=>i.id==id);if(i)S.arm=S.arm===i.w?'':i.w;U.sheet=null};
A.itemsell = id => {const i=takeItem(id);if(!i)return A.close();const g=Math.round(i.v*.5/50)*50||50;S.hot+=g;S.hotDays=3;sheet('cashout',g)};
A.itemdrop = id => {takeItem(id);U.sheet=null};
A.collectgo = (id,v) => {v=val(v);const i=S.items.find(i=>i.id==id);if(!i)return A.close();if(v<=(M().c>0?2:1)){startCase({role:'accused',title:'Selling stolen art',vs:'Lego City Police',ev:[['You tried to sell it to an officer',4]],jail:10,nogoods:1});takeItem(id);lawyer('The person in the white gloves was a detective.',S.kase);return sheet('say','The gloves came off',`You rolled a ${v}. There was a badge under the coat.`,'OK','close','r')}takeItem(id);const g=Math.round(i.v*.8/50)*50;S.hot+=g;S.hotDays=3;sheet('cashout',g)};
A.fence = () => {const g=Math.round(itemsV()*.5/50)*50;S.items=[];dropArm();S.hot+=g;S.hotDays=3;sheet('cashout',g)};
/* The police search your place. Better hiding spots help. */
const raidP = () => [.3,.5,.7,.9][Object.keys(MODES).indexOf(S.mode)]*[1,.6,.25][S.stash];
const raided = c => {if(!S.items.length||c.nogoods||!(c.jail>=5||c.life)||Math.random()>raidP())return;const gun=S.items.some(i=>i.k==='gun');c.ev.push(['Found at your place: '+itemList(S.items.slice(0,3))+(S.items.length>3?' and more':''),Math.min(4,1+Math.ceil(S.items.length/2)+(gun?1:0))]);S.items=[];dropArm()};
function raidMorning(o){if(S.stars<4||Math.random()>.35)return;const c={ev:[],jail:12};raided(c);if(c.ev.length){startCase({role:'accused',title:'Stolen goods',vs:'Lego City Police',ev:c.ev,jail:12,nogoods:1});lawyer('The police searched your place this morning and carried out '+low1(c.ev[0][0].replace('Found at your place: ',''))+'.',S.kase);o.push(['The police searched your place and found stolen things.'])}else o.push(['The police searched your place. They found nothing.'])}

/* the next two days. fut[0] is tomorrow, fut[1] is the day after */
const newFut = day => seeded('day'+day,() => {const d={},tips=pick(2,STK.length).map(i=>{const s=any(SRC),up=Math.random()<.55;return {k:STK[i][0],s:s[0],up,ok:Math.random()<s[1],t:any(up?['is about to announce something big','is selling out every day','got a big new customer']:['is losing its best people','has a problem nobody talks about','is about to miss its numbers'])}});
 for(const [k] of STK){const t=tips.find(t=>t.k===k);d[k]=rnd(-.045,.049);if(t){const m=rnd(.05,.12);d[k]=t.ok?(t.up?m:-m):(t.up?-.4:.4)*m*Math.random()}}
 return {ev:Math.random()<(.07+.16*(NET.on?NET.past(day-2)[0]:stage()))*({off:0,fewer:.5,more:2}[rule('events')]??1)?ri(0,EVENTS.length-1):-1,tips,d}});
const newTips = () => {S.fut=[newFut(S.day+1),newFut(S.day+2)];S.tips=S.fut[0].tips};
function stockMorning(o){if(!S.fut?.length)newTips();const f=S.fut.shift();S.fut.push(newFut(S.day+2));let r='';for(const [k] of STK){const a=S.px[k],p=a.at(-1)*(1+f.d[k]);a.push(Math.max(5,p>50?Math.round(p):Math.round(p*10)/10));if(a.length>10)a.shift()}
 for(const t of f.tips)r+=(r?' ':'')+`${t.s} ${t.ok?'was right':'was wrong'} about ${t.k}.`;S.tipres='Yesterday: '+r;S.tips=S.fut[0].tips;return f.ev}
/* Somebody you know gets kidnapped, or your pet: pay, try to get them out once a day, or wait until the kidnappers help themselves.
   n is their name, pid is who they are in Connections, boss means it's your boss, and pet is the animal, which leaves S.pets until it's home. A kid has only a name. */
const heldP = p => !!S.kidn&&S.kidn.pid===p.id;
// What you'd call a pet: Your dog, Your horse, Sven
const petN = p => {const n=PETS[p.i][0];return n==='Sven'?n:'Your '+low1(n.split(/ (?:and|with|\()/)[0])};
// Whoever they can get to that you'd pay for. Your kid first, then somebody close to you or your pet. Nobody if you don't know anybody
const victim = () => {const k=!helpK(/^Babysitter/)&&S.kids.find(k=>k.d<=S.day);if(k)return {n:k.n};
 const l=known().filter(p=>!p.gone).sort((a,b)=>b.tr-a.tr),pp=p=>p&&{n:p.n,pid:p.id},pet=any(S.pets.filter(p=>PETS[p.i][1]>=1000&&PETS[p.i][2]<=250));
 const near=[pp(l.find(p=>p.id===S.spouse)||l.find(p=>p.id===S.dating)),pp(any(l.filter(p=>p.id!==S.spouse&&p.id!==S.dating&&trN(p)>=22))),pet&&{n:petN(pet),pet}].filter(Boolean);
 const p=l.find(p=>trN(p)>=-15),b=bossNow();return near.length?any(near):p?pp(p):b?{n:b.n,boss:S.ji}:null};
const taken = v => {if(v.pet)S.pets=S.pets.filter(p=>p!==v.pet);S.kidn={...v,d:S.day,try:0};mail('No number','inbox','We have '+(v.pet?v.n.replace('Your','your'):v.n),'$25,000 and this is over. You have 3 days. Don’t call the police.',[['Deal with it','sheet|kidn']])};
const petHome = () => {if(S.kidn?.pet)S.pets.push(S.kidn.pet)};
const kidnap = o => {const v=!S.kidn&&victim();if(!v)return;taken(v);o.push([`${esc(v.n)}${v.boss!=null?', your boss,':''} was kidnapped`])};
// Games from before this could say that you were the one they took
const freeMe = () => {if(!S.kidn||S.kidn.n)return;const v=victim();S.kidn=null;S.inbox=S.inbox.filter(m=>m.s!=='You’re not going anywhere');loudly(o=>{if(v)return kidnap(o);mail('No number','inbox','You can go','We got the wrong person. Forget our faces.');o.push(['The kidnappers let you go. They got the wrong person.'])},[])};
// They're home. d is how they feel about what you did
const kidOver = d => {const k=S.kidn;petHome();if(k.pid)adj(per(k.pid),d);else if(k.boss===S.ji&&S.job)bossUp(d/2);S.kidn=null};
SH.kidn = () => {const k=S.kidn;if(!k)return `<h2>It’s over</h2><p>Everybody is home.</p>${btn('OK','close','yl')}`;const l=Math.max(1,3-(S.day-k.d));
 return `<h2>${esc(k.n)} was kidnapped</h2><p>They want $25,000, and you have ${pl(l,'day')} to get it. After that they take whatever is in your bank, up to $25,000.</p>${btn('Pay $25,000','kidpay','b',S.bank<25000||S.frozen)}${S.frozen?sm('Your account is frozen.'):S.bank<25000?sm(`You have ${usd(S.bank)} in the bank.`):''}${k.try===S.day?sm('You already tried to get them out today.'):`<p style="margin-top:14px"><b>Roll a 6 to break them out.</b> Miss and you get hurt. You can try once a day.</p>${dice('kidrun')}`}`};
A.kidpay = () => {if(!S.kidn||S.bank<25000||S.frozen)return;tx('Ransom',-25000);const n=S.kidn.n;kidOver(30);sheet('say',esc(n)+' is home','Nobody ever finds out who it was.')};
A.kidrun = v => {const k=S.kidn;if(!k||k.try===S.day)return A.close();v=val(v);k.try=S.day;if(v===6){kidOver(40);return sheet('say',esc(k.n)+' is home','You rolled a 6. They never saw it coming.')}S.hp=Math.max(10,S.hp-20);sheet('say','They were ready for you',`You rolled a ${v}. You lost 20 health.`)};
const kidMorning = o => {freeMe();const k=S.kidn;if(!k||S.day-k.d<3)return;kidOver(-15);const n=Math.min(25000,Math.max(0,S.frozen?0:S.bank));if(n)tx('Ransom',-n);o.push(n?[`${esc(k.n)} is home. The kidnappers took the money from your bank`,-n]:[esc(k.n)+' is home. There was no money for them to take.'])};
function eventMorning(i,o){loudList(o);loudly(kidMorning,o);i=okEv(i);if(i<0){if(S.day%3===0)headline('A quiet night in Lego City','Police report no crime alerts.');return}const e=EVENTS[i];if(e.up)for(const k in S.px)S.px[k].push(Math.max(5,Math.round(S.px[k].pop()*e.up)));if(perk('nul')&&e.f&&!S.jail)S.pend={i};else if(e.f)loudly(e.f,o,e.s);headline(e.t,e.s);o.push([e.t])}
// Who can see it: you, somebody on your team, or a good friend
const seer = () => {if(learned(17))return 'You';if(!S.heroes)return '';if(SEES.test(S.power?.n||''))return 'You';const m=S.team?.m.find(m=>SEES.test(m.p?.n||''));if(m)return m.n;const p=known().find(p=>p.pow&&SEES.test(p.pow.n)&&(p.tr>=50||p.id===S.spouse));return p?p.n:''};
const futBox = () => {const w=seer();if(!w||S.apoc)return '';return sec('The next two days',card(`<p class="sm">${w==='You'?'You saw this in a dream.':w+' saw this and told you.'}</p>${S.fut.map((f,i)=>{const l=Object.entries(f.d).map(([k,d])=>[k,(1+d)*(f.ev>=0&&EVENTS[f.ev].up||1)-1]).sort((a,b)=>b[1]-a[1]),end=S.apAt?.d===S.day+i+1;return `<p class="lab">${i?'The day after':'Tomorrow'}</p><p><b>${end?`${APOC[S.apAt.k][0]}. Get ready.`:f.ev<0?'A normal day':EVENTS[f.ev].see}.</b></p>${kv('Goes up most',`${l[0][0]} <span class="up">+${(l[0][1]*100).toFixed(0)}%</span>`)}${kv('Falls most',`${l.at(-1)[0]} <span class="dn">${(l.at(-1)[1]*100).toFixed(0)}%</span>`)}`.replace('ready..','ready.')}).join('')}`))};
