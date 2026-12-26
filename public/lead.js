'use strict';
/* The Sales page of a service company: ads, who it is for, the shop and its app. Later, a sales manager shows who did what, why customers left and the best price, and trains people.
   They also run the salespeople, c.reps = [{id, n, sd, sk, pay, ty, log}], who find customers on top of the ones who come by themselves. Salespeople never do the work, and workers never sell */
const SMTOP = 1.15; // they never ask for more than this part of what people would pay
const SMPAY = 400, SMMIN = 5, canSm = c => c.t==='Service'&&c.k!=='hero'&&!c.out;
// Training somebody yourself takes this much of a day's work away. A sales manager trains people while they work
const trainOff = () => .8, trainFee2 = w => 200+w.sk*100;
// Somebody who gets better at a service company wants a bit more pay, about half of what a new person that good would ask
const trainPay = (c,w) => {if(canSm(c))w.pay=round5(w.pay+kd(c).pay*.06)};
const smTeach = c => c.sm?.tr?[...c.team,...repsOf(c)].filter(w=>w.sk<10).sort((a,b)=>!!b.ld-!!a.ld||a.sk-b.sk).slice(0,1):[];
const smCand = c => c.smc??=(n=>({n,sd:seedOf(n)}))(newName(c.team.map(w=>w.n)));
/* salespeople */
const REPS = 6, CALLS = 1.5; // the most one manager can run, and how many customers one finds for every one a worker that good could serve
const REPT = [['Talks to everybody','I once sold an umbrella on a sunny day.'],['Never gives up','No just means not yet.'],['Everybody’s friend','People buy from people they like. People like me.'],['Knows everybody','My cousin knows half the city. I know the other half.'],['Tells it like it is','I never lie to a customer. That’s why they come back.'],['Up before everybody','By the time you open, I’ve talked to ten people.']];
const REPM = ['found a customer in line at City Eats','got a yes from somebody who said no twice','sold to a whole family on the beach','met a customer in an elevator','talked somebody out of going to a rival','got a customer’s neighbor to call too'];
const repsOf = c => c.sm&&c.reps||[], repPay = c => sum(repsOf(c),w=>w.pay);
const repOne = (c,sk) => {const n=newName([...c.team,...repsOf(c),...(c.rc||[])].map(w=>w.n));return {id:++S.nid,n,sd:seedOf(n),sk,ty:ri(0,REPT.length-1),mood:70,pay:round5(kd(c).pay*(.7+.12*sk))}};
const repCand = c => {if(!c.rc||S.day-c.rcd>=3){c.rcd=S.day;c.rc=[];const top=4+Math.floor((c.pop[0]||0)/20);for(let i=0;i<3;i++)c.rc.push(repOne(c,cl(ri(2,top),2,9)))}return c.rc};
// Customers salespeople can bring in. all = as if everybody in town knew you. The closer you get to that, the harder it is
const callsOf = (c,w) => workOf(w)*kd(c).cap*CALLS;
const extraOf = (c,base,all) => {const l=repsOf(c),room=Math.max(0,all*1.2-base);return l.length&&room>0?room*(1-Math.exp(-sum(l,w=>callsOf(c,w))/room)):0};
const allShare = (c,r,q,a) => {const p=[...c.pop];p[a]=100;return shareOf({...c,pop:p},r,q,a)[0]};
// What the company would make in a day at this price. x is the part of what people would pay for this team
const priceTry = (c,x) => {const k=kd(c),fw=worthOf(c),W=teamWork({...c,cm:0})*k.cap;let want=0,all=0;for(let a=0;a<=(c.reach||0);a++){const [s,w]=shareOf(c,x,teamQ(c),a),D0=25*k.sz*k.cap*M().mkt*drawOf(c)*fameMul(c)*appB(c)*[1,5,25][a];want+=D0*w*s;if(repsOf(c).length)all+=D0*allShare(c,x,teamQ(c),a)}want+=extraOf(c,want,all);return Math.min(W,want)*(x*fw-k.mat*(c.mx||1))};
const bestPrice = c => {let b=.6,v=-1e9;for(let x=.6;x<=SMTOP;x+=.02){const t=priceTry(c,x);if(t>v){v=t;b=x}}return round5(b*worthOf(c))};
const setPrice = (c,p) => {const f=p/c.price;c.price=p;for(const o of c.sv||[])o.price=Math.max(1,round5(o.price*f))};
// Whole sales for each person, in line with how much work they did. In the morning S.day is already the next day
function whoSold(c,n){
 const ws=c.team.map(w=>workOf(w)*paceOf(c,w)*(w.trd===S.day-1?1-trainOff(c):1)*rnd(.9,1.1)),t=sum(ws,x=>x)||1,q=ws.map(x=>x/t*n),r=q.map(Math.floor);
 let left=Math.round(n-sum(r,x=>x));for(const i of q.map((x,i)=>i).sort((a,b)=>q[b]-r[b]-q[a]+r[a]))if(left-->0)r[i]++;
 return r}
// Kept for the last 7 days: [sales, money in, what is left after pay and supplies]. For a salesperson: [customers they found]
function smDay(c,sold,rev,mat,lost,cost){
 if(!canSm(c))return;const r=whoSold(c,sold),up=1+(c.up||0)*.6,l=repsOf(c),all=sum(l,w=>callsOf(c,w))||1;
 c.team.forEach((w,i)=>{const p=sold?r[i]/sold:0;w.log=[...(w.log||[]),[r[i],Math.round(rev*p),Math.round((rev-mat)*p-payOf(c,w)*up)]].slice(-7)});
 let left=c.sellx||0;[...l].sort((a,b)=>b.sk-a.sk).forEach((w,i)=>{const n=i===l.length-1?left:Math.min(left,Math.round((c.sellx||0)*callsOf(c,w)/all));left-=n;w.log=[...(w.log||[]),[n]].slice(-7)});
 c.lost=lost;if(!c.sm)return;
 const star=l.filter(w=>w.log.at(-1)[0]>0);c.sm.say=star.length&&Math.random()<.5?`${any(star).n} ${any(REPM)} yesterday.`:'';
 if(c.sm.tr){let fee=0;const did=[];for(const w of smTeach(c)){const f=trainFee2(w);if(c.funds-fee-f<wage(c)*2)break;fee+=f;w.sk++;trainPay(c,w);w.mood=Math.min(100,w.mood+4);did.push(w.n)}c.sm.did=did;if(fee)cost.push(['Training',fee])}else c.sm.did=[];
 if(c.sm.pr)setPrice(c,bestPrice(c))}
// Teams from before this could be asking far too little. Somebody says so, now and then
const cheapTeam = c => {if(canSm(c)&&!c.ceo&&!c.sm?.pr&&!(c.chm>S.day)&&worthOf(c)>kd(c).fair*1.12&&c.price<worthOf(c)*.85){c.chm=S.day+15;mail(c.n,'business','You could charge more',`Your team is so good that people would pay about ${usd(round5(worthOf(c)))}. You ask ${usd(c.price)}.`,[['Change the price','co|'+c.id]])}};
A.smgo = n => {const c=S.co;if(!canSm(c)||+n&&(c.sm||c.team.length<SMMIN))return;if(+n)c.sm={...smCand(c),tr:1,pr:0,did:[]};else{c.sm=c.smc=null;c.reps=[];U.sheet=null}};
A.smset = k => {const m=S.co?.sm;if(m&&(k==='tr'||k==='pr')){m[k]=m[k]?0:1;if(k==='pr'&&m.pr)setPrice(S.co,bestPrice(S.co))}};
A.smprice = () => {const c=S.co;if(c?.sm)setPrice(c,bestPrice(c))};
A.rephire = i => {const c=S.co,w=c?.sm&&repCand(c)[+i];if(!w||repsOf(c).length>=REPS)return A.close();c.rc=c.rc.filter(x=>x!==w);c.reps=[...(c.reps||[]),w];sheet('say',w.n+' is on it','They’re out finding customers already. You’ll see how it went in the morning.')};
A.repout = id => {const c=S.co;c.reps=repsOf(c).filter(w=>w.id!=id);U.sheet=null};

/* screens */
const logOf = w => {const l=w.log||[];return {d:l.length,n:Math.round(sum(l,x=>x[0])),rev:sum(l,x=>x[1]||0),net:sum(l,x=>x[2]||0)}};
const smFace = (m,c='') => face({sd:m.sd??seedOf(m.n),fm:75},c);
const repRow = (c,w) => {const l=w.log?.at(-1);return row(w.n,l?`Found ${l[0]?pl(l[0],'customer'):'nobody'} yesterday`:'Started today','Skill '+w.sk,'sheet|rep|'+w.id,face({sd:w.sd,fm:l&&!l[0]?35:75}))};
SH.rep = id => {const c=S.co,w=repsOf(c).find(w=>w.id==id);if(!w)return '';const l=logOf(w),t=REPT[w.ty||0];return `<div class="aph">${face({sd:w.sd,fm:75},'lg')}<div><h2>${w.n}</h2><p class="sm">Salesperson, skill ${w.sk}. ${t[0]}</p></div></div><div class="chat">“${t[1]}”</div>${l.d?kv(l.d>1?`Customers in ${l.d} days`:'Customers yesterday',l.n):''}${kv('Pay',usd(w.pay)+' a day')}${btn('Let them go','repout|'+w.id,'r')}`};
SH.rephire = () => {const c=S.co;if(!c.sm)return '';const l=repCand(c);return `<h2>Hire a salesperson</h2>${l.length?l.map((w,i)=>card(`<div class="aph">${face({sd:w.sd,fm:70})}<div><b class="q">${w.n}</b><p class="sm">Skill ${w.sk}. ${REPT[w.ty][0]}</p></div></div><div class="chat">“${REPT[w.ty][1]}”</div>${btn(`Hire ${first(w)}, ${usd(w.pay)} a day`,'rephire|'+i,'g')}`)).join(''):`<p>Nobody else right now. ${first(c.sm)} is still looking.</p>${btn('OK','close','yl')}`}`};
SH.smout = () => {const c=S.co,n=repsOf(c).length;return c.sm?`<h2>Let ${c.sm.n} go?</h2><p>${n?`Your ${n===1?'salesperson leaves':n+' salespeople leave'} too. They work for ${first(c.sm)}.`:'You can hire somebody else later.'}</p>${btn('Let them go','smgo|0','r')}${btn('Keep them','close','w')}`:''};
// What the sales manager tells you when you open the page
const smSay = c => {const r=c.rep,n=repsOf(c).length;return !r||!c.team.some(w=>w.log?.length)?'Give me a day to see how things go around here.':r.want>r.cap*1.15?`We sent people away yesterday. ${n?'More salespeople won’t help. ':''}You need more workers, or better ones.`:r.cap>r.want*1.15&&n<REPS?n?'Your workers still have time. One more salesperson could fill it.':'Your workers have time for more customers. Let me hire somebody to go find them.':c.sm.say||'It’s going well. I wouldn’t change a thing.'};
const why2 = t => t?[[t.time,'Nobody had time for them'],[t.riv,'Went to '+(t.who||'a rival')],[t.price,'Thought it cost too much']].filter(x=>x[0]>0):[];
// Everything that brings in customers is on this page, from the first day. The sales manager's part opens up later
V2.sales = c => sec('Ads every day',card(adOpts(c)))+(canSm(c)?repView(c):'')+sec('Who is it for?',card(aimOpts(c)))+sec('Your main shop',card(shopOpt(c)))+forBox(c)+(canSm(c)&&c.sm?statView(c):'');
const repView = c => {
 const m=c.sm,few=c.team.length<SMMIN,reps=repsOf(c);
 if(!m&&few)return sec('Salespeople',card(`<p>Once ${SMMIN} people work for you, you can hire a sales manager. They find salespeople who bring in even more customers.</p>`));
 if(!m){const x=smCand(c);return sec('Salespeople',card(`<div class="aph">${smFace(x,'lg')}<div><h2>${x.n}</h2><p class="sm">Wants to be your sales manager</p></div></div><div class="chat">“Your people are good at the work. Let me find them more of it.”</div><p>${first(x)} hires and runs salespeople who go out and find customers. They also tell you who’s doing well, why customers leave and what to charge.</p>${btn(`Hire ${first(x)}, ${usd(SMPAY)} a day`,'smgo|1','g')}`))}
 return sec('Salespeople',card(`<div class="aph">${smFace(m,'lg')}<div><h2>${m.n}</h2><p class="sm">Your sales manager</p></div></div><div class="chat">“${smSay(c)}”</div>`)+(reps.length?list(reps.map(w=>repRow(c,w)).join('')):card('<p>Salespeople go out and find customers, on top of your ads. Your workers do the rest.</p>'))+(reps.length<REPS?btn('Hire a salesperson','sheet|rephire','b'):sm(`${REPS} is the most ${first(m)} can run.`)))};
const statView = c => {
 const m=c.sm,best=bestPrice(c),pct=c.price/best,ok=pct>.95&&pct<1.05,why=why2(c.lost),cr=c.crews||[],its=n=>itsOf(c,n),days=Math.max(0,...c.team.map(w=>logOf(w).d)),free=loose(c).map(w=>({w,...logOf(w)})).filter(x=>x.d).sort((a,b)=>b.net-a.net);
 const did=(t,x,a,f)=>row(t,`${x.n} ${its(x.n)}. Brought in ${usd(x.rev)}`,`<span class="${x.net<0?'dn':'up'}">${sg(x.net)}</span><br><small>after pay</small>`,a,f);
 return sec('Price',card(`<p>${ok?`<b>${usd(c.price)} is about right</b> for how good your people are.`:`${first(m)} would ask <b>${usd(best)}</b>. You ask ${usd(c.price)}.`}</p>${ok||m.pr?'':btn('Ask '+usd(best),'smprice','b')}`))+
 (c.lost?sec('Why customers left yesterday',why.length?list(why.map(x=>row(x[1],'',x[0])).join('')):card('<p>Nobody left. Everybody who wanted one got one.</p>')):'')+
 (days?sec(days>1?`How your people did in ${days} days`:'How your people did',list(cr.map(k=>{const x=inCrew(c,k).map(logOf),h=headOf(c,k);return did(crewN(k),{n:sum(x,y=>y.n),rev:sum(x,y=>y.rev),net:sum(x,y=>y.net)},'sheet|tmcrew|'+k.id,face({sd:h?.sd??seedOf(k.nm),fm:crewMood(c,k)}))}).join('')+free.map(x=>did(x.w.n,x,'sheet|worker|'+c.team.indexOf(x.w),face({sd:x.w.sd??seedOf(x.w.n),fm:x.w.mood}))).join(''))):'')+
 sec(`What ${first(m)} does for you`,card(opt(!!m.tr,'smset|tr','Trains people',m.did?.length?names(m.did)+' got better yesterday':'One person a day, for the normal fee. Nobody stops working')+opt(!!m.pr,'smset|pr','Sets the price','Whatever earns the most')+btn(`Let ${first(m)} go`,'sheet|smout','w')))};
