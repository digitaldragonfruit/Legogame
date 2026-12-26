'use strict';
/* How companies work. Nobody ever sees the hidden numbers, only what sold, what people say and the market share. */
const PLACE = ['City','Country','World'], ADW = {nat:['National TV ad',8000,3,1],wor:['World campaign',60000,3,2]}, ALLADS = {...ADS,...ADW};
const PAYUP = .03, COMEUP = .1; // how much more people pay, and how many more come, for each step of the team’s skill, see skUp. up on a service replaces the first one
const kd = c => c.t==='Service'?SERV[c.k]:c.t==='Manufacturing'?FIELDS[c.k]:{};
const kName = c => c.t==='Corp'?c.kind:c.t==='Manufacturing'?(c.k==='other'?c.desc:kd(c).n):c.t==='Service'?kd(c).co||kd(c).n:{Software:'Software',Investing:'Investment firm',Rental:'Rental company'}[c.t];
const skServ = k => {const v=SERV[k];if(v.team)return (S.team?.m.length||0)>0;if(v.any)return Object.values(S.skills).some(x=>x>=v.any);if(v.or)return Object.entries(v.or).some(([s,n])=>S.skills[s]>=n);return Object.entries(v.sk||{}).every(([s,n])=>S.skills[s]>=n)};
// Work experience: how far you got in each job, kept after you leave it. -1 = you never worked there.
const expOf = n => Math.max(S.exp?.[n]??-1,S.job&&JOBS[S.ji]?.n===n&&(S.jl||S.jd)?S.jl:-1);
const expServ = k => !SERV[k].job||S.fl?.k===k||SERV[k].job.some(([n,l])=>expOf(n)>=l);
const okServ = k => skServ(k)&&expServ(k);
const rankN = ([n,l]) => low1(l?JOBS.find(j=>j.n===n).path[l-1][0]:{'Food delivery':'Food delivery rider','Fishing boat crew':'Fishing boat crew member'}[n]||n);
const needJob = v => v.job?'experience as '+v.job.map(j=>an(rankN(j))).join(', ').replace(/, ([^,]*)$/,' or $1'):'';
const needSk = v => v.team?'A super team with somebody in it':v.any?'Any skill at level '+v.any:v.or?Object.entries(v.or).map(x=>x.join(' ')).join(' or '):Object.entries(v.sk).map(x=>x.join(' ')).join(', ')||'No skill needed';
const needServ = v => needSk(v)+(v.job?' and '+needJob(v):'');
const avgSk = c => {const l=c.team||[];return l.length?sum(l,w=>w.sk)/l.length:0};
const workOf = w => wF(w)*(.6+.1*w.sk)*cl(.55+w.mood/130,.55,1.15);
// What you can see of somebody's work: a slow worker looks like anybody else until people complain
const seenOf = w => workOf(w)/(w.flaw==='slow'&&!w.caught?.75:1);
const teamWork = (c,of=workOf) => (c.k==='hero'?Math.min(sum(c.team,of)*1.6,heroCap()/.9):sum(c.team,w=>of(w)*paceOf(c,w))+botWork(c)+helpW(c))*cl(1+(c.cm||0)/Math.max(1,c.team.length)*(Math.abs(c.cm)>1?1:1.6),.4,1.6)*(1+.6*(c.up||0));
const mates = c => c.grp?S.cos.filter(x=>x!==c&&x.grp===c.grp):[], partner = c => {const m=mates(c);return m.find(x=>x.t==='Software')||m[0]};
const joinQ = c => {const n=mates(c).length;return n?Math.min(.11,.05+.02*n):0};
const teamQ = c => .82+.045*avgSk(c)+(c.qb||0)+joinQ(c)+(c.t==='Service'&&skServ(c.k)?.03:0)+(c.arc?.07:0)+(c.k==='hero'?heroQ():0)+fineOf(c)*.5;
// A trained team at a service company: people pay more for it, and more of them come. It takes a while: it starts at skill 5, and level 10 counts as 6
const skUp = c => c.t==='Service'&&c.k!=='hero'?Math.max(0,avgSk(c)-5)*1.2:0;
const worthOf = c => kd(c).fair*(1+(kd(c).up||PAYUP)*skUp(c)+fineOf(c)), drawOf = c => 1+COMEUP*skUp(c);
const lvls = p => sum(Object.values(p.lv||{}),x=>x);
const fairOf = p => p.F*(1+.06*lvls(p));
const prodQ = (c,p) => teamQ(c)+(p.own?-.1+sum(Object.entries(p.lv),([b,n])=>n*(c.want?.includes(b)?.13:.065))+(p.base||0):0)-(p.copied?.12:0);
const wage = c => sum(c.team,w=>payOf(c,w))*(c.t==='Service'?1+(c.up||0)*.6:1)+(c.mgr?600:0)+(c.hm?HMPAY:0)+(c.sm?SMPAY+repPay(c):0)+(c.prods||[]).filter(p=>p.pm).length*450;
const avgProfit = c => c.hist.length?sum(c.hist.slice(-7),x=>x)/Math.min(7,c.hist.length):0;
// What a week usually makes. A company's first good day doesn't count as a whole week
const steady = c => c.hist.length?sum(c.hist.slice(-7),x=>x)/cl(c.hist.length,5,7):0;
const coVal = (c=S.co) => {if(!c)return 0;if(c.t==='Corp')return c.priv?c.val+Math.max(0,c.funds):S.px[c.k].at(-1)*STK.find(s=>s[0]===c.k)[2];
 if(c.t==='Investing')return Math.max(0,ivRaw(c));
 if(c.t==='Rental')return Math.max(0,c.funds+5*Math.max(0,steady(c)));
 return Math.max(0,Math.round((20*Math.max(0,steady(c))+150*Math.max(0,c.pop[0]-10)+c.funds+.5*(c.whc||0)+sum((c.prods||[]).filter(p=>p.own),p=>5000*(1+lvls(p)))+(c.suit?.3*suitSpent(c.suit):0))/1000)*1000)};
// Investors will pay a little for a good idea, even before it makes money
const askVal = c => c.t==='Corp'?coVal(c):Math.max(10000,coVal(c));
const rentItems = c => [...S.veh.map((v,i)=>({kind:'veh',i,on:v.rent===c.id,n:VEH[v.i][0],cost:VEH[v.i][1],r:.1,ch:.5,lose:.05})),...S.pets.map((p,i)=>({kind:'pets',i,on:p.rent===c.id,n:PETS[p.i][0],cost:PETS[p.i][1],r:.1,ch:.333,lose:.022})),...(c.arms||[]).map((n,i)=>({kind:'arms',i,on:1,n,cost:WEAPONS[n][0],r:.15,ch:.333,lose:.05}))].filter(x=>x.on);
const newWorker = c => {const top=3+Math.floor((c.pop[0]||0)/14),sk=cl(ri(1,top),1,10),b=c.t==='Service'?kd(c).pay:c.t==='Software'?190:c.t==='Corp'?c.pay0:300;return {n:any(PEOPLE.filter(n=>!c.team.some(w=>w.n===n)&&!(c.cand||[]).some(w=>w.n===n)).concat(c.team.length>18?['New hire']:[])),sk,mood:60,pay:round5(b*(.7+.12*sk))}};
const newRival = (c,big) => {const fo=FOE[c.k];if(!big&&fo&&!c.riv.some(r=>r.n===fo)&&!isCEO(fo)&&c.t!=='Corp'&&!(fo==='Stark Industries'&&S.stark==='after')){const st=fo==='Stark Industries',r={n:fo,who:'solid',city:1,big:0,s:st?1.35:1.05,st:st?999:40,pr:st?.92:rnd(.92,1.05),q:st?1.12:1.03,war:0};c.riv.push(r);return r}const n=RNAMES.filter(x=>!c.dead.includes(x)&&!c.riv.some(r=>r.n===x));if(!n.length)return null;const r={n:big?any(['Lex Industries','Hammer Global','Mega Block Corp.'].filter(x=>!c.riv.some(r=>r.n===x))):any(n),who:big?'solid':any(Object.keys(WHO)),big:big?1:0,s:big?2.4:rnd(.5,1.05),st:big?60:ri(3,7),pr:big?.66:rnd(.85,1.12),q:rnd(.92,1.08),war:big?1:0};if(!r.n)return null;c.riv.push(r);return r};
/* Three kinds of customers look at price, quality and fame differently. */
const pf = r => cl(2-1.02*r,.02,1.5);
const att = (r,q,f,aim) => (pf(r)**2.3*q**.7*(aim==='cheap'?1.3:.95)+pf(r)**1.1*q**2.6*(aim==='best'?1.3:.95)+pf(r)**1.4*q*(.65+f/70)*(aim==='trust'?1.3:.95))/3;
// How strong a rival looks to your customers. People who want the best at a service company barely care that somebody else is cheaper. They leave for somebody better, and being huge only helps so much
const proud = c => c.t==='Service'&&c.aim==='best';
// A name people know keeps customers at a service company when a rival goes cheaper, whoever they are: from 0 (nobody knows you yet) to 1. It has to be earned, and it goes away when people forget you
const trusted = (c,a=0) => c.t==='Service'?cl(((c.pop?.[a]||0)-20)/45,0,1):0;
const pull = (c,x,q,a=0) => {const t=trusted(c,a),p=x.pr<1?1-(1-x.pr)*(1-.8*t)*(proud(c)?.2:1):x.pr,s=proud(c)?Math.min(x.s,1.5):x.s-Math.max(0,x.s-1.5)*t;return s*att(p,x.q,35)*(proud(c)?cl((x.q/q)**3,.35,1.5):1)};
const shareOf = (c,r,q,a,lock) => {const f=c.pop[a]||0,aw=f/(f+25),m=att(r,q,f,c.aim)*aw,k=kd(c),o=sum(c.riv,x=>pull(c,x,q,a))*.5*(k.comp||1)*(lock?.75:1)*[1,1.25,1.5][a]+[0,.5,.9][a];return [m/(m+o+.12),Math.sqrt(aw)]};
// How much people like you compared to your rivals, whether they bought anything yet or not. This isn't the market share, see cityShare
const likeShare = (c,a=0) => {if((c.reach||0)<a||!c.live)return 0;if(c.t==='Service')return shareOf(c,c.price/worthOf(c),teamQ(c),a)[0]*Math.sqrt(c.pop[a]/(c.pop[a]+25));const ps=(c.prods||[]).filter(p=>!p.big&&p.on);if(c.t==='Software'){const l=c.progs.filter(p=>p.live);return l.length?cl(sum(l,p=>p.h/100)*c.pop[a]/(c.pop[a]+90)*.6,0,.95):0}return ps.length?sum(ps,p=>shareOf(c,p.price/fairOf(p),prodQ(c,p),a,p.lock)[0]*Math.sqrt(c.pop[a]/(c.pop[a]+25)))/Math.max(1,ps.length):0};
/* The market share people see: what you sold in the last 7 days, out of everything that was sold. The big contracts of a factory don't count.
   c.slog = [[city, country, world], ...], one for each day. Sales count at the usual price: jobs at a service company, dollars at the others. */
const AREAN = [1,5,25], SOFTN = [1,.9,1.7]; // how much bigger each market is than the city, and the same for apps
const byPart = (n,w) => {const t=sum(w,x=>x);return w.map(x=>t>0?n*x/t:0)};
// Splits a day of sales over the city, the country and the world. w = how much people wanted in each. The city comes first, so growing never costs you your city
const byArea = (n,w) => {const far=w[1]+w[2]>0,home=far?Math.min(n,w[0]):n;return [home,...byPart(n-home,w.slice(1))]};
const softArea = (c,n) => byPart(n,SOFTN.map((x,a)=>a<=(c.reach||0)?x:0));
// What everybody together buys on a normal day
const buysOf = (c,a) => {const k=kd(c),all=c.t==='Service'?25*k.sz*k.cap:c.t==='Software'?sum([...new Set(c.progs.filter(p=>p.live).map(p=>p.k))],i=>PROGS[i][3]*5.2):12*2800*2.9;return all*(c.t==='Software'?SOFTN:AREAN)[a]*M().mkt};
// What the others sell. Rivals make it bigger, and without them there are still small shops
const restSold = (c,a) => buysOf(c,a)*(kd(c).comp||1)*(.6+.25*sum(c.riv,r=>r.s));
// Companies from before this only know what they sold yesterday, so that counts for the days before it too
const oldSold = c => {if(!c.rep)return [];const w=[0,1,2].map(a=>buysOf(c,a)*likeShare(c,a)),d=c.t==='Software'?softArea(c,sum(c.progs.filter(p=>p.live),p=>p.last||0)):byArea(c.t==='Service'?(c.sv0??c.rep.sold??0)+sum((c.sv||[]).filter(o=>o.on),o=>(o.last||0)*o.F):sum(c.prods.filter(p=>p.on&&!p.big),p=>(p.last||0)*p.F),w);return Array(Math.min(7,c.hist.length)).fill(d)};
const cityShare = (c,a=0) => {if((c.reach||0)<a||!c.live)return 0;const x=sum(c.slog||oldSold(c),d=>d[a]||0)/7,o=restSold(c,a);return x>0?x/(x+o):0};
const shareW = (c,a=0) => {const n=cityShare(c,a)*100;return n<=0?'0':n<1?'less than 1':String(Math.round(n))};
const say2 = (c,r,q,cap,want) => {const l=c.riv.filter(x=>x.pr<r*.85)[0],o=[];o.push(l&&trusted(c)>.5?`“${l.n} is cheaper, but I know these people. I’m staying.”`:l?`“${l.n} is a lot cheaper.”`:r>1.3?'“Way too expensive for what it is.”':r<.7?'“How is this so cheap? I told all my friends.”':q>1.15?'“Better than anything else in the city.”':q<.9?'“It’s not very good, honestly.”':'“Does what it says. Fair price.”');o.push(want>cap?'“Sold out again by the time I got there.”':want<cap*.5?'“Never heard of them until today.”':c.ads.length?'“Saw them in the paper and had to try it.”':'“My neighbor told me about it.”');return o};
// Good and bad news about a service company gets around over a few days, not all at once
const talk = (c,p) => {if(c.t==='Service')c.buzz=(c.buzz||0)+p;else c.pop[0]=cl(c.pop[0]+p,1,100)};
const effect = (c,e,who) => {
 const w=c.team?.find(x=>x.n===who),p=(c.progs||[]).find(x=>x.n===who);
 if(e.f)c.funds+=e.f;if(e.p)talk(c,e.p);if(e.m&&w)w.mood=cl(w.mood+e.m,0,100);if(e.all)c.team.forEach(x=>x.mood=cl(x.mood+e.all,0,100));
 if(e.q){c.qb=Math.min(.2,(c.qb||0)+e.q);c.qd=6}if(e.w&&w)w.pay=round5(w.pay*(c.t==='Service'?1.06:1.15));if(e.c)c.cm=(c.cm||0)+e.c;if(e.sk&&w)w.sk=Math.min(10,w.sk+1);if(e.quit&&w&&c.team.length>1)c.team=c.team.filter(x=>x!==w);
 if(e.h&&p)p.h=cl(p.h+e.h,5,100);if(e.hall)c.progs.forEach(x=>x.h=cl(x.h+e.hall,5,100));if(e.mat){c.mx=e.mat;c.mxd=5}if(e.bulk)c.bulk=e.bulk;if(e.rep&&(e.rep<0||ivBusy(c.iv)))c.iv.rep=Math.max(Math.min(0,c.iv.rep),c.iv.rep+e.rep);
 if(e.v){const [ch,u,d]=e.v,x=Math.random()<ch?u:d,a=S.px[c.k];if(c.priv)c.val=Math.round(c.val*(1+x));else a[a.length-1]=Math.max(5,+(a.at(-1)*(1+x)).toFixed(0));c.mul=(c.mul||1)*(1+x*.5);c.lastv=x}
 if(e.L)c.later.push({d:S.day+ri(1,3),L:e.L,who})};
const fill = (t,c,who) => t.replace(/\$(?!\d)/g,who||'they').replace(/#/g,who||'it').replace(/~/g,low1(kd(c).risk||'a bug'));
// At a service company, a rival tries to hire one of your people at most every 7 days, and the same person at most every 30
const POACH = 3, poached = (c,n) => c.t==='Service'&&((c.pch??-99)>S.day-7||(c.team.find(w=>w.n===n)?.pch??-99)>S.day-30||c.team.find(w=>w.n===n)?.ld==='kind');
function newChoices(c){
 c.big=[];c.small=[];if(!c.live||c.out||c.ceo)return;const kind=c.t;
 const fits=q=>q[2]?q[2]===c.k:!(c.k==='jewels'&&q[1].some(o=>o[1].mat)),bl=(BIG[kind]||[]).filter(fits),sm=(SMALL[kind]||[]).map((q,i)=>i).filter(i=>fits(SMALL[kind][i]));for(let i=0,n=Math.random()<.35?2:1;i<n&&bl.length;i++){const [q]=bl.splice(ri(0,bl.length-1),1);c.big.push({i:BIG[kind].indexOf(q)})}
 if(c.mgr||!SMALL[kind])return;
 const who=kind==='Service'?askers(c).map(w=>w.n):kind==='Software'?c.progs.filter(p=>p.live).map(p=>p.n):c.prods.filter(p=>p.on&&!p.pm).map(p=>p.n),used=[];
 for(const n of who.slice(0,8)){const ok=sm.filter(i=>!(i===POACH&&poached(c,n))),fresh=ok.filter(i=>!used.includes(i)),i=any(fresh.length?fresh:ok);if(kind==='Service'&&i===POACH){c.pch=S.day;const w=c.team.find(w=>w.n===n);if(w)w.pch=S.day}used.push(i);c.small.push({i,who:n})}}
const lateNews = (c,o) => {const now=c.later.filter(x=>x.d<=S.day);c.later=c.later.filter(x=>x.d>S.day);for(const x of now)if(Math.random()<x.L[0]&&!(c.ceo&&((x.L[3].f||0)<0||(x.L[3].p||0)<0))){effect(c,x.L[3],x.who);mail(c.n,'business',fill(x.L[1],c,x.who),fill(x.L[2],c,x.who)+(x.L[3].f?`\n\n${x.L[3].f<0?'It cost':'You made'} ${usd(Math.abs(x.L[3].f))}.`:''),[['Open the company','co|'+c.id]])}};
function endCo(c,why){gone(c);headline(c.n+' goes out of business','The bank took what was left.');mail('New Bricktrons Bank','bank',c.n+' is closed',why)}
/* one company, one day */
function coDay(c,o){
 if(!c.live)return;const m=M();if(c.t==='Corp')return corpDay(c,o);
 // choices nobody made
 if(c.small.length||c.big.length){for(const q of [...c.small.map(q=>[SMALL[c.t][q.i],q.who]),...c.big.map(q=>[BIG[c.t][q.i]])])if(Math.random()<.5){const x=q[0][1].at(-1);effect(c,x[1],q[1]);if(c.t!=='Investing')c.pop[0]=Math.max(1,c.pop[0]-.25)}}
 lateNews(c,o);
 if(['Service','Manufacturing','Software'].includes(c.t))c.slog=(c.slog||oldSold(c)).slice(-6);
 if(c.t==='Investing')investDay(c,o);else if(c.t==='Rental')rentDay(c,o);else if(c.t==='Software')softDay(c,o);else sellDay(c,o);
 if(!S.cos.includes(c))return;
 c.cm=0;if(c.qd>0&&--c.qd===0)c.qb=0;if(c.mxd>0&&--c.mxd===0)c.mx=1;
 c.hist.push(Math.round(c.rep?.profit||0));if(c.hist.length>14)c.hist.shift();
 autoDiv(c);
 if(c.pub){const v=coVal(c)/1000;c.pub.px.push(Math.max(1,Math.round(v*rnd(.96,1.05))));if(c.pub.px.length>8)c.pub.px.shift()}
 if(c.pub&&voted(c)){}
 for(const w of c.team||[]){w.mood=cl(w.mood+(w.mood>55?-1:.6)*(m.start>1&&w.mood>55?1.3:1),0,100);if(w.mood<22&&c.team.length>1&&Math.random()<.3){c.team=c.team.filter(x=>x!==w);mail(w.n,'business','I quit','I’ve had enough. Good luck with '+c.n+'.')}}
 if(c.funds<0&&c.team?.length>1){const w=c.team.pop();o.push([esc(c.n)+' couldn’t make payroll. '+w.n+' quit.'])}
 if(c.funds<-6000-.5*Math.max(0,avgProfit(c)))return endCo(c,'The company ran out of money and couldn’t pay its bills, so we’ve shut it down.');
 if(c.own<=50&&!c.out&&!c.board&&avgProfit(c)<0&&Math.random()<.35){c.board=1;mail(c.inv[0]?.n||'The owners','business','We need to talk about '+c.n,'I put real money into this company and the numbers aren’t good. Come to a meeting at Dunder Mifflin.',[['See Owners','co|'+c.id+'|owners']])}
 if(c.ceo){c.pop[0]=Math.min(100,c.pop[0]+.6);(c.team||[]).forEach(w=>w.mood=Math.max(60,w.mood));c.quiet=0}else if(c.mgr){c.pop[0]=Math.min(100,c.pop[0]+.15);c.team.forEach(w=>w.mood=Math.min(100,w.mood+.5))}
 hedgeDay(c);staffDay(c,o);newCand(c);newChoices(c)}
function fade(c){const m=M(),sv=c.t==='Service';let g=[0,0,0];for(const a of c.ads){const x=ALLADS[a];g[x[3]||0]+=x[2]}const l=LOCS[c.loc||0];g[0]+=l[2]*.35;
 if(sum(g,x=>x)>=1.9)c.quiet=0;else if(sv&&c.ads.length)c.quiet=Math.max(0,c.quiet-1);else c.quiet=Math.min(5,c.quiet+(g[0]?0:1));
 if(sv&&c.buzz){const b=Math.abs(c.buzz)<.3?c.buzz:c.buzz*.35;c.pop[0]=cl(c.pop[0]+b,1,100);c.buzz-=b}
 for(let a=0;a<3;a++)c.pop[a]=cl((c.pop[a]+g[a]*1.6*45/(45+c.pop[a]))*(1-Math.min(.5,(sv?[.02,.025,.03,.04,.06,.2]:[.02,.03,.05,.09,.14,.2])[c.quiet]*m.fade*(sv?1.15:1))),a?0:1,100)}
// Splits the team's work over everything people asked for. Returns how many of each get done, never more work than there is
function shareWork(O,room){
 const use=sum(O,o=>o.w*o.F);if(use<=room+1e-9)return O.map(o=>o.w);
 const fr=Math.max(0,room)/use,n=O.map(o=>Math.floor(o.w*fr)),by=O.map((o,i)=>i).sort((a,b)=>O[b].w*fr-n[b]-O[a].w*fr+n[a]);
 let left=room-O.reduce((t,o,i)=>t+n[i]*o.F,0),did=1;
 while(did){did=0;for(const i of by)if(n[i]<O[i].w&&O[i].F<=left+1e-9){n[i]++;left-=O[i].F;did=1}}
 return n}
// Everything that kept the team from doing a normal day of work, for the company page. It runs in the morning, when S.day is already the next day
const slowBy = c => {const tr=c.team.filter(w=>w.trd===S.day-1).map(w=>w.n);return {tr,off:(c.cm||0)+trainOff(c)*tr.length<-.05?1:0,sad:c.team.filter(w=>w.mood<50).length,slow:c.team.some(w=>w.flaw==='slow'&&!w.caught)?1:0}};
function sellDay(c,o){
 const k=kd(c),m=M(),sv=c.t==='Service',W=teamWork(c),cost=[];let rev=0,sold=0,cap=0,want=0,mat=0,bad=0,roy=0,cut=0,made=[],why=null;fade(c);
 const area=AREAN;
 if(sv){
  const q=teamQ(c),fw=worthOf(c),r=c.price/fw,all=W*k.cap+(c.part||0);cap=Math.floor(all+1e-9);const O=[{F:1,price:c.price,m:1},...(c.sv||[]).filter(o=>o.on)],b=c.bulk?Math.round(cap*c.bulk[0]):0;
  let lp=0,lr=0,all1=0;const wa=[0,0,0];O.forEach((o,i)=>{o.w=0;const ro=o.price/(fw*o.F);for(let a=0;a<=c.reach;a++){const [s,w]=shareOf(c,ro,q,a),D0=25*k.sz*k.cap*m.mkt*drawOf(c)*fameMul(c)*appB(c)*area[a]*rnd(.88,1.12)*w/(1+.8*i)/Math.max(1,o.F);o.w+=D0*s;wa[a]+=D0*s*o.F;if(!i&&repsOf(c).length)all1+=25*k.sz*k.cap*m.mkt*drawOf(c)*fameMul(c)*appB(c)*area[a]*allShare(c,ro,q,a);if(ro>1)lp+=D0*(shareOf(c,1,q,a)[0]-s);if(c.riv.length)lr+=D0*(shareOf({...c,riv:[]},ro,q,a)[0]-s)}if(!i){const x=extraOf(c,o.w,all1);c.sellx=repsOf(c).length?Math.round(x):null;o.w+=x}o.w=Math.round(o.w);want+=o.w});
  const n=shareWork(O,all-b);let done=0,work=0;O.forEach((o,i)=>{done+=n[i];work+=n[i]*o.F;rev+=n[i]*o.price;if(o.m)c.sv0=n[i];else o.last=n[i];delete o.w});
  // Work that was too little for one more sale counts toward tomorrow, as long as somebody is waiting
  const short=done<want;c.part=short?cl(all-b-work,0,2.2):0;want+=b;c.slog.push(byArea(work+b,wa));
  rev+=b*c.price*(c.bulk?.[1]||0);sold=done+b;c.bulk=null;if(c.k==='hero')rev*=heroPrem();why={...slowBy(c),b,big:work>done?1:0};cap=short?sold:Math.max(sold,cap);mat=(work+b)*k.mat*(c.mx||1);
  c.booked=sold>0&&sold>=cap*.9?1:0;smDay(c,sold,rev,mat,{time:Math.max(0,want-b-done),price:Math.round(lp),riv:Math.round(lr),who:[...c.riv].sort((x,y)=>pull(c,y,q)-pull(c,x,q))[0]?.n},cost);crewDay(c,c.booked,cost);cheapTeam(c);c.rs=say2(c,r,q,cap,want);
 }else{
  wkPre(c);matDeal(c,o);batDay(c,o);c.short=0;
  let left=W*(c.bat?.5:1);const F1=2800;
  for(const x of [...c.cons]){const p=c.prods.find(p=>p.id===x.p);if(!p)continue;const b=Math.min(p.built||0,x.left);if(b){p.built-=b;x.left-=b;if(x.by)got(p,b*x.price*(1-x.up/100)*warF(x.b));rev+=b*x.price*(1-x.up/100)*warF(x.b);sold+=b}
   const n=Math.min(x.left,left*.75*F1/p.F+(x.part||0)),w=Math.floor(n),f=canMake(c,p,w);if(f<w)c.short+=w-f;x.part=f<w?0:n-w;left-=f*p.F/F1;x.left-=f;if(x.by)got(p,f*x.price*(1-x.up/100)*warF(x.b));rev+=f*x.price*(1-x.up/100)*warF(x.b);sold+=f;mat+=useMat(c,f*mfOf(c,p));roy+=f*(p.roy||0);p.last=f+b;
   if(x.left<=0){c.cons.splice(c.cons.indexOf(x),1);c.pop[0]=Math.min(100,c.pop[0]+4);c.trust=(c.trust||0)+1;addEg(p,6);wkDone(c,x);mail(x.b,'business','Everything arrived',`All ${x.n} came on time. We’ll remember that.`,[['Open the company','co|'+c.id]])}
   else if(S.day>=x.due){const pen=Math.round(x.left*x.price*(.25+x.up/100));c.cons.splice(c.cons.indexOf(x),1);c.pop[0]*=.85;c.funds-=pen;c.trust=(c.trust||0)-2;addEg(p,-20);mail(x.b,'business','You missed the deadline',`${x.left} of ${x.n} never came. The contract is over and you owe ${usd(pen)}, including what we paid up front.`,[['Open the company','co|'+c.id]])}}
  const civ=c.prods.filter(p=>p.on&&!p.big),day=[0,0,0];const ds=civ.map((p,i)=>{let w=0,z=0;const wa=[0,0,0];const q=prodQ(c,p)*(p.fresh>0?1.12:1),r=p.price/fairOf(p);for(let a=0;a<=c.reach;a++){const [s,aw]=shareOf(c,r,q,a,p.lock);const d=12*F1/p.F*m.mkt*fameMul(c)*wkDem(c,p)*nameM(p)*(c.k==='weapons'?S.stark==='after'?1.35:.95:1)*area[a]/(1+.5*i);wa[a]=d*aw*s*p.F;w+=d*rnd(.8,1.2)*aw*s;if(repsOf(c).length)z+=d*.89*allShare(c,r,q,a,p.lock)}if(p.fresh>0)p.fresh--;return [p,w,q,r,z,0,wa]});factReps(c,ds);
  const need=sum(ds,d=>d[1]*d[0].F/F1),fr=need>0?Math.min(1,left/need):0;cap=0;
  for(const [p,w,q,r,,,wa] of ds){const n=w*fr+(p.part||0),g=Math.floor(n),f=canMake(c,p,g);if(f<g)c.short+=g-f;p.part=f<g?0:n-g;p.last=f;sold+=f;byArea(f*p.F,wa).forEach((x,a)=>day[a]+=x);want+=w;cap+=need?w*left/need:left*F1/p.F;rev+=f*p.price;cut+=f*p.price*.08;mat+=useMat(c,f*mfOf(c,p));roy+=f*(p.roy||0);made.push([p,q,r])}
  c.slog.push(day);bad=spoil(c);if(c.short)o.push([`${esc(c.n)} ran out of ${low1(matN(c))}. ${pl(c.short,'customer')} left with nothing.`]);
  want=Math.round(want);cap=Math.round(cap);if(made[0])c.rs=say2(c,made[0][2],made[0][1],cap,want);else c.rs=c.cons.length?['“They’re busy with a big order.”']:['“What do they even make?”'];
  for(const p of c.prods){if(p.pat>0&&--p.pat===0){p.pat=-1;mail('Patent office','business','Patent approved',p.n+' is yours. If somebody copies it, you can take them to court.')}
   if(p.own&&p.on&&!p.copied&&lvls(p)>0&&Math.random()<(p.pat===-1?.015:.09))copyIt(c,p)}
  if(c.res&&--c.res.days<=0&&!c.res.done){c.res.done=1;mail(c.n,'business','The team is done',c.res.t==='new'?'Your own design is ready to test.':c.res.t==='suit'?'The suit upgrade is finished.':c.res.b+' is ready.',[['See it','co|'+c.id+'|'+(c.res.t==='suit'?'suit':'make')]]);if(c.res.t!=='new')finishRes(c)}
  c.leads=c.leads.filter(l=>l.end>S.day);
  suitDay(c,o);serDay(c,o);factDay(c,o,ds,cost);const wk=wkDay(c,o);rev+=wk.rev;cost.push(...wk.cost);
 }
 cost.push(['Wages',wage(c)],[sv?'Supplies':'Materials',mat],['Rent and bills',(sv?120:450)*(1+(c.up||0)*.6)+LOCS[c.loc||0][1]/20],['Ads',sum(c.ads,a=>ALLADS[a][1])]);if(c.k==='hero'&&S.team){cost.push(['The heroes and their base',tDay(S.team)]);rev+=spons(S.team)}if(roy)cost.push(['Blueprints',roy]);softCost(c,rev,cost);if(cut)cost.push([k.shop+'’s cut',cut]);if(bad>1)cost.push(['Materials that went to waste',bad]);
 report(c,rev,cost,sold,cap,want);c.rep.why=why||slowBy(c);if(!sv)c.funds+=mat+bad;rivalsDay(c,o)}
const mfOf = (c,p) => p.F*(c.k==='other'?(MATS[c.matk]||MATS.Plastic)[1]:kd(c).mf)*(1+.02*lvls(p)-(p.lv?.Cheap?.08*p.lv.Cheap:0));
// A rival starts selling one just like yours. False if there is no rival to do it
function copyIt(c,p){const x=c.riv.find(r=>r.who==='copy')||c.riv[0];if(!x)return false;p.copied=1;x.q+=.1;if(p.pat===-1)mail('Dana Whitlock, lawyer','court',x.n+' copied '+p.n,'You have a patent, so we can take them to court. Do you want to?',[['Take them to court','suecopy|'+c.id+'|'+p.id]]);else mail('Daily Bugle','news',x.n+' has one just like '+p.n,'You never patented it, so there’s nothing you can do except make it better.',[['Open the company','co|'+c.id+'|lics']]);return true}
function report(c,rev,cost,sold,cap,want){let boss=0,out=sum(cost,x=>x[1]);if(rev>out&&(c.ceo||c.out||c.own<100)){const b=(rev-out)*.2;cost.push([c.ceo||c.out?'CEO, 20% of profit':'You, for running it, 20%',b]);out+=b;if(!c.ceo&&!c.out)tx('CEO pay, '+c.n,boss=b)}c.funds+=rev-out;c.rep={day:S.day,sold:Math.round(sold),cap,want,rev,cost,out,profit:rev-out,boss};c.tot=(c.tot||0)+rev-out}
/* Rivals of a service company. None of this cares whether you made a profit. */
const RIVGAP = 12, RIVTOP = 3, RIVOK = 2, BIGWAR = 12; // days between two newcomers, most small rivals at once, how many the city has room for in the long run, days a huge company keeps its lowest price
// The lowest price a rival can ask, as a part of the usual price: what one sale costs them in supplies and wages
const rivMin = k => cl((k.mat+k.pay*1.5/k.cap)/k.fair,.6,.85);
const small = c => c.riv.filter(x=>!x.big), rested = c => S.day-(c.rivd??-99)>=RIVGAP;
const rivCame = (c,m) => small(c).length<Math.min(RIVTOP,m.max+1)&&rested(c)&&Math.random()<m.riv*.4;
// With too many companies in town, the weakest one closes sooner or later
const rivLeft = c => {const l=small(c).filter(x=>!x.city).sort((a,b)=>a.s-b.s);if(small(c).length>RIVOK&&l.length&&Math.random()<.08){const x=l[0];c.riv.splice(c.riv.indexOf(x),1);headline(x.n+' closes its doors','There wasn’t enough work for everybody.');mail('Daily Bugle','news',x.n+' has closed',`Too many companies wanted the same customers. ${c.n} is still here.`)}};
function rivalsDay(c,o){
 const m=M(),sv=c.t==='Service',sh=likeShare(c),k=kd(c),low=sv?rivMin(k):0,r0=sv?c.price/k.fair:(p=>p?p.price/fairOf(p):1)(c.prods.find(p=>p.on&&!p.big));
 for(const x of [...c.riv]){
  if(x.pr<low)x.pr=low;
  if(x.war){x.st-=r0<x.pr*.96?2:r0<=x.pr*1.03?1:x.who==='cut'?.4:0;x.d=(x.d||0)+1;
   if(x.st<=0&&!x.city){c.riv.splice(c.riv.indexOf(x),1);c.dead.push(x.n);headline(x.n+' closes its doors',c.n+' won the price war.');wrongd(x.n+'’s owner',c.n+' put them out of business');mail('Daily Bugle','news',x.n+' is finished',`They couldn’t keep up with ${c.n}. Their customers need somewhere to go.`)}
   else if(!x.big&&(x.d>8||x.city&&x.d>5)){x.war=0;x.d=0;x.pr=.95}
   else if(x.big&&sv&&x.d>BIGWAR){x.war=0;x.d=0;x.pr=.88;mail(x.n,'business','Our sale is over',`Even we can’t lose money forever. Our prices are going back up, but we’re not leaving.`,[['See your options','co|'+c.id+'|rivals']])}}
  else if(Math.random()<(.012+.012*m.start)*(sh>.4?1.7:1)*(x.who==='cut'?2.2:x.who==='solid'?.2:1)){x.war=1;x.seen=0;x.d=0;x.pr=Math.max(low,Math.min(x.pr,r0)*.8);mail(x.n,'business','We just cut our prices',`${x.pr<r0?`We’re about ${Math.round((1-x.pr/r0)*100)}% cheaper than you now.`:'This is as low as we can go.'} ${c.n} is welcome to try and keep up.`,[['See your options','co|'+c.id+'|rivals']])}
  if(!c.ceo&&x.who==='dirty'&&Math.random()<.05*m.start){const w=c.team.find(w=>w.mood<45);if(w&&c.team.length>1){c.team=c.team.filter(y=>y!==w);mail(w.n,'business','I took another job',x.n+' offered me more, and I wasn’t happy here.')}else if(Math.random()<.5){talk(c,-2);o.push([x.n+' is spreading rumors about '+esc(c.n)+'.'])}}
  x.s=cl(x.s*rnd(.985,1.02),.3,3)}
 if(sv)rivLeft(c);
 if((!sv||rested(c))&&Math.random()<m.giant*(sv?.3:.7)&&!c.riv.some(x=>x.big)){const x=newRival(c,1);if(x){c.rivd=S.day;x.pr=Math.max(low,x.pr);headline(x.n+' moves in on '+low1(kName(c)),'They can afford to lose money for a very long time.');mail(x.n,'business','Nothing personal','We’re entering your market with much lower prices. We can keep that up for a long time.',[['See your options','co|'+c.id+'|rivals']])}}
 else if(sv?rivCame(c,m):c.riv.length<m.max+1&&Math.random()<m.riv*.8*(c.rep.profit>0?1.2:.5)){const x=newRival(c);if(x){c.rivd=S.day;headline(x.n+' opens for business',c.n+' has company.');o.push([x.n+' is now competing with '+esc(c.n)])}}}
function softDay(c,o){
 const m=M();fade(c);let W=sum(c.team,w=>w.sk*wF(w)*cl(.55+w.mood/130,.55,1.15))*(1+(c.cm||0)*.3),rev=0;const cost=[['Wages',wage(c)],['Servers and bills',150+sum(c.progs.filter(p=>p.live),p=>100+pSum(p,4)*[1,1.5,2.2][c.reach])],['Ads',sum(c.ads,a=>ALLADS[a][1])]],live=c.progs.filter(p=>p.live);
 const fix=c.fix??30;let fw=W*fix/100;W-=fw;if(live.length)for(const p of live)p.h=cl(p.h-rnd(3,7)*(m.start>1?1.15:1)+fw/live.length*2.2/(1+p.k*.7),5,100);else W+=fw;
 const b=appJob(c);if(b){const t=b.nb||b;t.did+=W;if(t.did>=t.need){if(b.nb)appBuilt(c,b);else{b.done=1;mail(c.n,'business',b.n+' is finished','Roll to see how people like it.',[['Launch it','co|'+c.id+'|make']])}}}
 for(const p of live){p.last=appRev(c,p,m);rev+=p.last}
 c.slog.push(softArea(c,rev));
 c.rs=live.length?[live.some(p=>p.h<45)?'“It crashes every time I open it.”':'“I use it every day.”',c.pop[0]<12?'“Never heard of it.”':'“Everybody at the bar is talking about it.”']:['“Is it out yet?”'];
 for(const x of swCli(c))rev+=x.swf||0;appAds(c);
 report(c,rev,cost,live.length,3,0);rivalsSoft(c,o)}
function rivalsSoft(c,o){if(c.riv.length<M().max&&Math.random()<M().riv*.7){const x=newRival(c);if(x)o.push([x.n+' is now competing with '+esc(c.n)])}c.riv.forEach(x=>{x.war=0;x.s=cl(x.s*rnd(.98,1.03),.3,2)})}
function rentDay(c,o){
 let rev=0,n=0;fade(c);const it=rentItems(c),ad=c.ads.length>0;for(const x of [...it].reverse()){if(Math.random()<x.ch*(ad?1:.55)*M().mkt){n++;rev+=x.cost*x.r;if(Math.random()<x.lose){(x.kind==='arms'?c.arms:S[x.kind]).splice(x.i,1);mail(c.n,'business','The '+x.n+' never came back','The renter gave a fake name. It’s gone.')}}}
 report(c,rev,[['Ads',sum(c.ads,a=>ALLADS[a][1])],['Parking and care',40*it.length]],n,it.length,0);c.rs=n?['“Clean, and it started right away.”']:['“Do they rent anything good?”']}
/* Making deals. Two numbers go back and forth until somebody says yes or walks out. */
const negVal = (g,t=1) => g.k==='con'?g.n*D.na*(D.nb/100+(1-D.nb/100)*.92):(+D.na||0)+(+D.nb||0)*g.N*.82*t;
const negScore = g => g.k==='con'?D.na*(1+D.nb/100*.15):negVal(g,g.trust);
const negLim = g => {const m=1+.03*M().deal-.08*cityEase(),d=S.skills.Debate;return g.k==='con'?g.V*[.9,.96,1.01,1.05][Math.min(3,g.r)]*(2-m)*(1+.012*d):g.V*[1.12,1.02,.95,.9][Math.min(3,g.r)]*m*(1-.012*Math.min(12,d))};
// Leaving and coming back the same day carries on where you left off
const negKey = g => g.cid+'|'+g.key;
const startNeg = g => {const old=S.negs?.[negKey(g)],on=old?.d===S.day;g.r=on?old.r:0;if(on){const f=g.V/old.V;g.ask=[old.ask[0]*f,g.k==='con'?old.ask[1]:old.ask[1]*f];g.line=old.line}U.neg=g;D.na=round5(g.ask[0]);D.nb=g.k==='con'?g.ask[1]:round5(g.ask[1]);g.ask=[D.na,D.nb];sheet('neg')};
const negKeep = g => {S.negs??={};for(const k in S.negs)if(S.negs[k].d<S.day)delete S.negs[k];S.negs[negKey(g)]={d:S.day,r:g.r,ask:g.ask,line:g.line,V:g.V}};
LIVE.neg = () => {const g=U.neg;return g?`Worth about <b>${usd(negVal(g))}</b> today${g.k==='con'?'. '+g.n+' for '+usd(D.na)+' each':', if you sell about '+Math.max(1,Math.round(g.N))+' in 20 days'}`:''};
SH.neg = () => {const g=U.neg;return `<h2>${esc(g.title)}</h2><p class="sm">${esc(g.who)}${g.r?'. Round '+(g.r+1)+' of 4':''}</p><div class="chat">${g.line}</div>${g.info?sm(g.info):''}<label for="na">${g.la}</label>${num('na',Math.max(1,round5(g.ask[0]*.05)),'neg',g.la)}<label for="nb">${g.lb}</label>${num('nb',g.k==='con'?5:Math.max(1,round5(g.ask[1]*.1)),'neg',g.lb)}<div class="card key">${live('neg')}</div>${btn(g.r?'Send this offer':'Make an offer','negsend','b')}${btn('Take their deal, '+usd(g.ask[0])+(g.k==='con'?' each with '+g.ask[1]+'% up front':' plus '+usd(g.ask[1])+' a sale'),'negtake','w')}`};
A.negtake = () => {const g=U.neg;D.na=g.ask[0];D.nb=g.ask[1];negWin(g)};
A.negsend = () => {const g=U.neg,s=negScore(g),l=negLim(g),sell=g.k==='con';D.na=Math.max(0,+D.na||0);D.nb=Math.max(0,+D.nb||0);if(sell)D.nb=Math.min(60,D.nb);
 if(sell?s<=l:s>=l)return negWin(g);
 if(sell?s>l*1.45:s<l*.5||g.r>=3){A.negout();return sheet('say','They walked out',g.r>=3?'Four rounds is enough for them. Try again in 3 days.':'That offer insulted them. They won’t talk to you for 3 days.')}
 if(sell&&g.r>=3){A.negout();return sheet('say','They went with somebody else',`${g.rb} got the deal.`)}
 g.r++;const mv=.32+.02*Math.min(8,S.skills.Debate);g.ask=[0,1].map(i=>{const mine=i?+D.nb:+D.na;return sell&&i?Math.round(g.ask[1]+(mine-g.ask[1])*mv):round5(g.ask[i]+(mine-g.ask[i])*mv)});
 if(!sell){const v=g.ask[0]+g.ask[1]*g.N*.82*g.trust;if(v<l){const f=l/v;g.ask=g.ask.map(x=>round5(x*f))}}
 g.line=esc(any(sell?['We have a budget. Try this.','Closer. We can’t go that high.','Our general would laugh at that. Here’s ours.']:['Not enough. How about this?','We’re getting somewhere. Meet us here.','We put years into this. Try this.'])+(g.r===3?' This is our last round.':''));negKeep(g)};
A.negout = () => {const g=U.neg;delete S.negs?.[negKey(g)];const c=S.cos.find(x=>x.id===g.cid);if(c){c.mad={...(c.mad||{}),[g.key]:S.day+3};if(g.k==='con')c.leads=c.leads.filter(l=>l.id!==g.lead)}U.neg=null;U.sheet=null};
function negWin(g){const c=S.cos.find(x=>x.id===g.cid);if(c&&(g.k==='con'||c.funds>=Math.round(+D.na)))delete S.negs?.[negKey(g)];const a=Math.round(+D.na),b=Math.round(+D.nb*100)/100;if(!c)return A.close();
 if(g.k==='con'){const up=Math.round(g.n*a*b/100),by=c.leads.find(l=>l.id===g.lead)?.by;c.funds+=up;if(by)got(c.prods.find(p=>p.id===g.pid),up);c.cons.push({b:g.who,p:g.pid,n:g.n,left:g.n,price:a,up:b,due:S.day+g.days,...(by?{by:1}:{})});c.leads=c.leads.filter(l=>l.id!==g.lead);U.neg=null;if(g.m)S.danger=cl(S.danger+.3,0,10);headline(c.n+' lands a deal with '+g.who,`${g.n} of them, due in ${g.days} days.`);return sheet('say','Signed',`${g.n} for ${usd(a)} each, due in ${g.days} days.${up?' They paid '+usd(up)+' up front.':''}\n\nIf you’re late, you pay it back plus a penalty.`)}
 if(c.funds<a)return sheet('say','The company can’t pay that',`You need ${usd(a)} now. ${esc(c.n)} has ${usd(c.funds)}. Put money in, or offer less now and more for each sale.`,'Back to the deal','negback');
 c.funds-=a;U.neg=null;
 if(g.k==='bp'){addProd(c,{n:g.what,F:g.F,big:g.big,roy:b,lock:g.lock,from:g.who});return sheet('say','You have the blueprint',`${g.what}: ${usd(a)} now and ${usd(b)} for each one you sell.${g.lock?' Nobody else can use it.':''}`,g.big?'Find a buyer':'Set the price','co|'+c.id+(g.big?'|deals':'|make'))}
 if(g.k==='soft'){c.softr=b/g.F;return sheet('say','Software deal signed',`About ${usd(b)} for each one you sell from now on.`)}
 if(g.k==='vib'){c.suit.vib=1;c.suit.vr=b;return sheet('say','Wakanda agreed','You can build with vibranium now. Every suit you sell sends them '+usd(b)+'.')}}
A.negback = () => sheet('neg');
const trustOf = c => cl(.55+c.pop[0]/110,.55,1);
const addProd = (c,p) => {p={id:++S.nid,on:1,lv:{},pat:0,price:round5(p.F),fresh:4,...p};if(c.prods.some(x=>x.on))p.pm=p.pm||0;if(!p.big&&c.prods.filter(x=>x.on&&!x.big&&!x.pm).length>2)p.on=0;c.prods.push(p);c.live=1;c.quiet=0;return p};
const mad = (c,k) => (c.mad?.[k]||0)>S.day;

/* Suits */
const lvSpent = lv => sum(Object.values(lv),n=>sc0()*(SUITX**n-1)/(SUITX-1)), suitSpent = s => lvSpent(s.lv);
const drain = s => (s.lv.Flight||0)+(s.lv.Weapons||0)*1.2+(s.lv.Space||0)*.6;
function finishRes(c){const r=c.res;if(!r)return;c.res=null;if(r.t==='suit'){c.suit.lv[r.b]=(c.suit.lv[r.b]||0)+1;return}const p=c.prods.find(p=>p.id===r.p);if(p){p.lv[r.b]=(p.lv[r.b]||0)+1;p.fresh=5;p.copied=0}}
