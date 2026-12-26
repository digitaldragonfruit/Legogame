'use strict';
/* The sales manager of a service company: who sold what, what each person costs and brings in, why customers left, the best price, and training */
const SMTOP = 1.15; // they never ask for more than this part of what people would pay
const SMPAY = 400, SMMIN = 5, canSm = c => c.t==='Service'&&c.k!=='hero'&&!c.out;
// Training somebody yourself takes this much of a day's work away. A sales manager trains people while they work
const trainOff = () => .8, trainFee2 = w => 200+w.sk*100;
// Somebody who gets better at a service company wants a bit more pay, about half of what a new person that good would ask
const trainPay = (c,w) => {if(canSm(c))w.pay=round5(w.pay+kd(c).pay*.06)};
const smTeach = c => c.sm?.tr?c.team.filter(w=>w.sk<10).sort((a,b)=>a.sk-b.sk).slice(0,1):[];
// What the company would make in a day at this price. x is the part of what people would pay for this team
const priceTry = (c,x) => {const k=kd(c),fw=worthOf(c),W=teamWork({...c,cm:0})*k.cap;let want=0;for(let a=0;a<=(c.reach||0);a++){const [s,w]=shareOf(c,x,teamQ(c),a);want+=25*k.sz*k.cap*M().mkt*drawOf(c)*fameMul(c)*appB(c)*[1,5,25][a]*w*s}return Math.min(W,want)*(x*fw-k.mat*(c.mx||1))};
const bestPrice = c => {let b=.6,v=-1e9;for(let x=.6;x<=SMTOP;x+=.02){const t=priceTry(c,x);if(t>v){v=t;b=x}}return round5(b*worthOf(c))};
const setPrice = (c,p) => {const f=p/c.price;c.price=p;for(const o of c.sv||[])o.price=Math.max(1,round5(o.price*f))};
// Whole sales for each person, in line with how much work they did. In the morning S.day is already the next day
function whoSold(c,n){
 const ws=c.team.map(w=>workOf(w)*(w.trd===S.day-1?1-trainOff(c):1)*rnd(.9,1.1)),t=sum(ws,x=>x)||1,q=ws.map(x=>x/t*n),r=q.map(Math.floor);
 let left=Math.round(n-sum(r,x=>x));for(const i of q.map((x,i)=>i).sort((a,b)=>q[b]-r[b]-q[a]+r[a]))if(left-->0)r[i]++;
 return r}
// Kept for the last 7 days: [sales, money in, what is left after pay and supplies]
function smDay(c,sold,rev,mat,lost,cost){
 if(!canSm(c))return;const r=whoSold(c,sold),up=1+(c.up||0)*.6;
 c.team.forEach((w,i)=>{const p=sold?r[i]/sold:0;w.log=[...(w.log||[]),[r[i],Math.round(rev*p),Math.round((rev-mat)*p-w.pay*up)]].slice(-7)});
 c.lost=lost;
 if(!c.sm)return;
 if(c.sm.tr){let fee=0;const did=[];for(const w of smTeach(c)){const f=trainFee2(w);if(c.funds-fee-f<wage(c)*2)break;fee+=f;w.sk++;trainPay(c,w);w.mood=Math.min(100,w.mood+4);did.push(w.n)}c.sm.did=did;if(fee)cost.push(['Training',fee])}else c.sm.did=[];
 if(c.sm.pr)setPrice(c,bestPrice(c))}
// Teams from before this could be asking far too little. Somebody says so, now and then
const cheapTeam = c => {if(canSm(c)&&!c.ceo&&!c.sm?.pr&&!(c.chm>S.day)&&worthOf(c)>kd(c).fair*1.12&&c.price<worthOf(c)*.85){c.chm=S.day+15;mail(c.n,'business','You could charge more',`Your team is so good that people would pay about ${usd(round5(worthOf(c)))}. You ask ${usd(c.price)}.`,[['Change the price','co|'+c.id]])}};
A.smgo = n => {const c=S.co;if(!canSm(c)||+n&&c.team.length<SMMIN)return;c.sm=+n?{n:newName(c.team.map(w=>w.n)),tr:1,pr:0,did:[]}:null};
A.smset = k => {const m=S.co?.sm;if(m&&(k==='tr'||k==='pr')){m[k]=m[k]?0:1;if(k==='pr'&&m.pr)setPrice(S.co,bestPrice(S.co))}};
A.smprice = () => {const c=S.co;if(c?.sm)setPrice(c,bestPrice(c))};
const logOf = w => {const l=w.log||[];return {d:l.length,n:sum(l,x=>x[0]),rev:sum(l,x=>x[1]),net:sum(l,x=>x[2])}};
V2.sales = c => {
 const k=kd(c),its=n=>n===1?k.it:k.its||k.it+'s',m=c.sm;
 if(!m)return sec('Sales manager',card(`<p>A sales manager keeps the numbers and helps your team sell:</p><ul class="pl"><li>What each person sold, costs and earns you</li><li>Why customers left without buying</li><li>The best price for your team</li><li>Training every day, without losing any work</li></ul>${btn('Hire a sales manager, '+usd(SMPAY)+' a day','smgo|1','b',c.team.length<SMMIN)}${c.team.length<SMMIN?sm(`You need at least ${SMMIN} people on the team first.`):''}`));
 const l=c.team.map((w,i)=>({w,i,...logOf(w)})).sort((a,b)=>b.net-a.net),days=Math.max(0,...l.map(x=>x.d)),t=c.lost,best=bestPrice(c),pct=c.price/best;
 const why=t?[[t.time,'Nobody on the team had time for them'],[t.riv,'Went to '+(t.who||'a rival')],[t.price,'Thought it cost too much']].filter(x=>x[0]>0):[];
 return sec(m.n+', sales manager',card(m.did?.length?`<p>${names(m.did)} got better at the job yesterday.</p>`:c.team.every(w=>w.sk>=10)?'<p>Everybody on your team is as good as it gets.</p>':m.tr&&c.rep?'<p>Nobody was trained yesterday. The company needs two days of wages in the bank first.</p>':'<p>Ready to work.</p>'))+
 sec('Price',card(`<p>${pct>.95&&pct<1.05?`<b>${usd(c.price)} is about right</b> for this team.`:`I’d ask about <b>${usd(best)}</b>. You ask ${usd(c.price)}.`}</p>${m.pr?'':btn('Use '+usd(best),'smprice','b',best===c.price)}`))+
 sec(days>1?`Who sold what, last ${days} days`:'Who sold what',l.length&&days?list(l.map(x=>row(x.w.n,x.d?`${x.n} ${its(x.n)}. Brought in ${usd(x.rev)}`:'Started today',x.d?`<span class="${x.net<0?'dn':'up'}">${sg(x.net)}</span><br><small>after pay</small>`:'','sheet|worker|'+x.i,face({sd:x.w.sd??seedOf(x.w.n),fm:x.w.mood}))).join(''))+sm('After their pay and supplies. Ads and rent aren’t counted.'):card('Come back after a day of business.'))+
 (t?sec('Customers you lost yesterday',why.length?list(why.map(x=>row(x[1],'','About '+x[0])).join('')):card('None. Everybody who wanted one got one.')):'')+
 sec('What they do for you',card(opt(!!m.tr,'smset|tr','Train the team every day',`One person a day, whoever needs it most. Costs the normal fee, and nobody stops working`)+opt(!!m.pr,'smset|pr','Set the price every day','They pick what earns the most')+btn('Let them go','smgo|0','w')))};
