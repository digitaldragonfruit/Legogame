'use strict';
/* Teams inside a service company. A lead looks after up to 5 people: teaches them, keeps them happy and settles the small things.
   c.crews = [{id, job, bo, nm}]. job: 'do' = does the work, 'sell' = brings in customers. bo = the bonus on a fully booked day. nm = the lead's name.
   Everybody stays in c.team. w.tm = the id of their team, w.ld = what they are good at, only for the lead. */
const CREWN = 6, CALLS = 1.5; // most people on a team with the lead, and how many customers somebody can talk to for every one they could have worked for
const LEADS = {
 quick:['Fast','Their team gets more done','more done',.015],
 fine:['Perfectionist','People pay more for their team’s work','on top of what people would pay',.012],
 kind:['People person','Their team is always happy, and rivals can’t hire the lead away','more done, on top of what a good mood does',.006],
 cheap:['Saver','Their team costs less to pay','less pay',.025]};
const BONUS = [['No bonus','',0,0],['Small bonus','10% extra pay on a fully booked day',.1,2.2],['Big bonus','25% extra pay on a fully booked day',.25,4]];
const canCrew = c => canSm(c)&&c.team.length>=SMMIN;
const crewOf = (c,w) => w.tm?(c.crews||[]).find(x=>x.id===w.tm):null, inCrew = (c,k) => c.team.filter(w=>w.tm===k.id);
const headOf = (c,k) => k&&c.team.find(w=>w.ld&&w.tm===k.id), leadOf = (c,w) => headOf(c,crewOf(c,w)), loose = c => c.team.filter(w=>!w.tm);
const brings = (c,w) => crewOf(c,w)?.job==='sell', doers = c => c.crews?.length?c.team.filter(w=>!brings(c,w)):c.team||[], sellers = c => c.crews?.length?c.team.filter(w=>brings(c,w)):[];
// How much a lead's specialty is worth to everybody on their team, 0 if it is another one
const ldPerk = (c,w,p) => {if(!c.crews?.length)return 0;const l=leadOf(c,w);return l?.ld===p?LEADS[p][3]*l.sk:0};
const paceOf = (c,w) => 1+ldPerk(c,w,'quick')+ldPerk(c,w,'kind'), payOf = (c,w) => w.pay*(1-ldPerk(c,w,'cheap'));
const fineOf = c => c.crews?.length&&c.team.length?sum(c.team,w=>ldPerk(c,w,'fine'))/c.team.length:0;
// Customers a sales team can bring in on top of the ones who come by themselves. all = as if everybody in town knew you. The closer you get to that, the harder it is
const callsOf = (c,w) => workOf(w)*paceOf(c,w)*kd(c).cap*CALLS;
const extraOf = (c,base,all) => {const l=sellers(c),room=Math.max(0,all*1.2-base);if(!l.length||room<=0)return 0;return room*(1-Math.exp(-sum(l,w=>callsOf(c,w)*(w.trd===S.day-1?1-trainOff(c):1))/room))};
const allShare = (c,r,q,a) => {const p=[...c.pop];p[a]=100;return shareOf({...c,pop:p},r,q,a)[0]};
const crewW = (c,k) => k.job==='sell'?'Sales team':'Work team';
const crewN = (c,k) => (k.nm||'').split(' ')[0]+'’s '+low1(crewW(c,k));
const leadRaise = (c,w) => {w.pay=round5(w.pay*1.25)};
const newLead = c => {const sk=cl(4+Math.floor((c.pop[0]||0)/25)+ri(-1,2),4,9),n=newName(c.team.map(w=>w.n));return {id:++S.nid,n,sd:seedOf(n),sk,mood:65,pay:round5(kd(c).pay*(.7+.12*sk)*1.5),ld:any(Object.keys(LEADS))}};
const leadCand = c => {if(!c.lc||S.day-c.lcd>=3){c.lcd=S.day;c.lc=[newLead(c),newLead(c),newLead(c)]}return c.lc};
const toCrew = (c,w,k) => {if(crewOf(c,w)?.job!==k.job)delete w.log;w.tm=k.id;delete w.ld};
const fillCrews = c => {for(const k of c.crews||[])if(k.job==='do'&&headOf(c,k))for(const w of loose(c)){if(inCrew(c,k).length>=CREWN)break;toCrew(c,w,k)}};
const putLead = (c,k,w,p) => {if(!crewOf(c,w)||crewOf(c,w).job!==k.job)delete w.log;w.tm=k.id;w.ld=p;k.nm=w.n;k.gone=0};
// Every morning: the bonus, one person taught every second day, and a happier team
function crewDay(c,full,cost){
 if(!c.crews?.length)return;let bon=0,fee=0;
 c.crews=c.crews.filter(k=>inCrew(c,k).length);
 for(const k of c.crews){const l=headOf(c,k),t=inCrew(c,k),b=BONUS[k.bo||0];
  if(full&&b[2]){bon+=sum(t,w=>w.pay*b[2]);t.forEach(w=>w.mood=Math.min(100,w.mood+b[3]))}
  if(!l){if(!k.gone){k.gone=1;t.forEach(w=>w.mood=Math.max(0,w.mood-8));mail(c.n,'business','A team lost its lead',`${k.nm} is gone, and ${pl(t.length,'person has','people have')} nobody to look after them. They work without a lead until you pick a new one.`,[['Pick a new lead','cotm|'+c.id+'|'+k.id]])}continue}
  for(const w of t)if(l.ld==='kind')w.mood=Math.min(100,Math.max(w.mood,70)+2);else if(w.mood<62)w.mood+=1.5;
  k.did='';if((S.day+k.id)%2)continue;
  const w=t.filter(w=>w!==l&&w.sk<l.sk).sort((a,b)=>a.sk-b.sk)[0],f=w&&trainFee2(w);
  if(w&&c.funds-fee-bon-f>=wage(c)*2){fee+=f;w.sk++;trainPay(c,w);w.mood=Math.min(100,w.mood+4);k.did=w.n}}
 fillCrews(c);if(bon)cost.push(['Bonuses',bon]);if(fee){const x=cost.find(x=>x[0]==='Training');if(x)x[1]+=fee;else cost.push(['Training',fee])}}
// People on a team go to their lead with small problems. The rest, and the leads, still come to you
const askers = c => c.crews?.length?c.team.filter(w=>w.ld||!leadOf(c,w)):c.team;

/* screens */
const leadP = w => {const p=LEADS[w.ld];return p?p[1]+(p[3]?`. Right now ${Math.round(p[3]*w.sk*100)}% ${p[2]}`:''):''};
const crewRow = (c,k) => {const l=headOf(c,k),t=inCrew(c,k),m=sum(t,w=>w.mood)/t.length,x=t.map(logOf),d=Math.max(...x.map(y=>y.d)),n=sum(x,y=>y.n);
 return row(crewN(c,k),l?`${LEADS[l.ld][0]}, skill ${l.sk}. ${pl(t.length,'person','people')}, <span class="${m<40?'dn':''}">${low1(moodW(m))}</span>${d?`. ${k.job==='sell'?'Found '+pl(n,'customer'):n+' '+itsOf(c,n)} in ${pl(d,'day')}`:''}`:'<span class="dn">Needs a new lead</span>',usd(sum(t,w=>payOf(c,w)))+'<br><small>a day</small>','sheet|tmcrew|'+k.id,face(l?{sd:l.sd??seedOf(l.n),fm:l.mood}:{sd:0,fm:30}))};
const whoPl = c => low1(kd(c).w).replace(/person$/,'peopl')+(/person$/.test(kd(c).w)?'e':'s');
const itsOf = (c,n) => n===1?kd(c).it:kd(c).its||kd(c).it+'s';
const perRow = (c,w) => row(w.n+(w.ld?', lead':w.lead?', specialist':''),`Skill ${w.sk}. <span class="${w.mood<40?'dn':''}">${moodW(w.mood)}</span>${eachN(c,w)&&'. '+eachN(c,w)}`,usd(payOf(c,w))+'<br><small>a day</small>','sheet|worker|'+c.team.indexOf(w),face({sd:w.sd??seedOf(w.n),fm:w.mood}));
const crewBox = c => {if(!canSm(c))return '';const l=c.crews||[],no=!canCrew(c)||l.length>=6,part=j=>l.filter(k=>k.job===j).map(k=>crewRow(c,k)).join(''),w=part('do'),s=part('sell');
 return (l.length?'':sec('Teams',card(`<p>Split everybody into teams of up to ${CREWN} and put a lead in charge of each. The lead teaches them, keeps them happy and settles the small things, so you only have to look after the leads.</p>`)))+
 sec('Work teams',(w?list(w):card(`<p>${workSay(c)}</p>`))+btn('Make a work team','tmnew|do','b',no))+
 sec('Sales teams',(s?list(s):card(`<p>${sellSay(c)}</p>`))+btn('Make a sales team','tmnew|sell','b',no||doers(c).length<2)+(canCrew(c)?'':sm(`You need at least ${SMMIN} people first.`)))+
 sec('Sales manager',list(row(c.sm?c.sm.n:'Nobody yet','One person for the whole company, not on any team. They show you the stats','','tab|sales')))};
const carCo = c => c.k==='sales'||c.k==='realtor';
const workSay = c => carCo(c)?'They sell to the customers who come in.':'They do the work for your customers.';
const sellSay = c => carCo(c)?`They go out and find new customers, on top of your ads, and send them to your work teams.`:'They go out and find new customers, on top of your ads. They don’t do any of the work themselves.';
const jobOpts = (c,on) => opt(on==='do','setd|cj|do','Work team',workSay(c))+opt(on==='sell','setd|cj|sell','Sales team',sellSay(c));
const pickLead = (c,k) => {const own=c.team.filter(w=>!w.ld).sort((a,b)=>b.sk-a.sk),p=D.cp||'quick',ok=doers(c).length>1||(k?.job||D.cj||'do')==='do',id=k?.id||0;
 return `<label>What is the lead good at?</label>${Object.entries(LEADS).map(([x,l])=>opt(p===x,'setd|cp|'+x,l[0],l[1])).join('')}<label>Promote one of your own</label>${sm('They want 25% more pay.')}${list((k?own.filter(w=>w.tm===k.id).concat(own.filter(w=>w.tm!==k.id)):own).slice(0,6).map(w=>row(w.n,`Skill ${w.sk}. ${moodW(w.mood)}`,usd(round5(w.pay*1.25))+'<br><small>a day</small>',ok||w.tm===id?`tmgo|${id}|own|${c.team.indexOf(w)}`:'',face({sd:w.sd??seedOf(w.n),fm:w.mood}))).join(''))}<label>Or hire somebody from outside</label>${sm(fullW(c)?'24 people is the most one place can hold.':'They already have a specialty, and cost more.')}${list(leadCand(c).map((w,i)=>row(w.n,`${LEADS[w.ld][0]}. Skill ${w.sk}`,usd(w.pay)+'<br><small>a day</small>',fullW(c)?'':`tmgo|${id}|out|${i}`,face(w))).join(''))}`};
A.tmnew = j => {D.cj=j==='sell'?'sell':'do';D.cp='quick';sheet('tmnew')};
SH.tmnew = () => {const c=S.co;return `<h2>Make a ${D.cj==='sell'?'sales':'work'} team</h2><label>What kind of team?</label>${jobOpts(c,D.cj||'do')}${pickLead(c)}`};
SH.tmlead = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);return k?`<h2>Pick a new lead</h2>${sm('For '+crewN(c,k)+'.')}${pickLead(c,k)}`:''};
A.tmgo = (id,how,i) => {const c=S.co,p=LEADS[D.cp]?D.cp:'quick';if(!c||!canSm(c)||how==='out'&&fullW(c))return A.close();
 let k=(c.crews||[]).find(k=>k.id==id);if(!k&&(!canCrew(c)||(c.crews||[]).length>=6))return A.close();
 const w=how==='out'?leadCand(c)[+i]:c.team[+i];if(!w||how!=='out'&&w.ld)return A.close();
 const job=k?.job||(D.cj==='sell'?'sell':'do');if(job==='sell'&&how!=='out'&&!brings(c,w)&&doers(c).length<2)return A.close();
 if(!k){k={id:++S.nid,job,bo:0,nm:w.n};c.crews=[...(c.crews||[]),k]}
 for(const x of inCrew(c,k))if(x.ld)delete x.ld;
 if(how==='out'){c.lc=c.lc.filter(x=>x!==w);c.team.push(w)}else{leadRaise(c,w);w.mood=Math.min(100,w.mood+12)}
 putLead(c,k,w,how==='out'?w.ld:p);while(inCrew(c,k).length>CREWN){const x=inCrew(c,k).filter(x=>!x.ld).sort((a,b)=>a.sk-b.sk)[0];delete x.tm;if(k.job==='sell')delete x.log}fillCrews(c);sheet('tmcrew',k.id)};
A.cotm = (id,k) => {A.co(id,'team');U.sheet=['tmlead',k]};
SH.tmcrew = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k)return '';const l=headOf(c,k),t=inCrew(c,k),i=l?c.team.indexOf(l):-1,b=k.bo||0,pay=sum(t,w=>w.pay);
 return `<h2>${crewN(c,k)}</h2>${l?`<p><b>${l.n}, ${low1(LEADS[l.ld][0])}.</b> ${leadP(l)}.</p>`:`<p class="warn in">This team has no lead.</p>${btn('Pick a new lead','sheet|tmlead|'+k.id,'b')}`}${k.job==='sell'?sm(c.sellx!=null?`They found ${pl(c.sellx,'customer')} yesterday. They only pay off while your other people have time to serve them.`:'They start tomorrow. They only pay off while your other people have time to serve the customers they find.'):''}${k.did?sm(l?.n.split(' ')[0]+' taught '+k.did+' yesterday.'):''}
 ${l?btn(l.sk>=10?l.n.split(' ')[0]+' is as good as it gets':`Train ${l.n.split(' ')[0]}, ${usd(trainFee2(l))}`,'wk|train|'+i,'b',l.sk>=10||l.trd===S.day||c.funds<trainFee2(l))+sm('The better the lead, the more it helps everybody. A lead can teach people up to their own level.'):''}
 <p class="lab">On this team</p>${list([...t].sort((a,b)=>!!b.ld-!!a.ld||b.sk-a.sk).map(w=>perRow(c,w)).join(''))}${t.length<CREWN?btn('Add somebody','sheet|tmadd|'+k.id,'w'):sm(`${CREWN} is the most one lead can look after.`)}
 <p class="lab">Bonus</p>${BONUS.map((x,j)=>opt(b===j,`tmbo|${k.id}|${j}`,x[0],x[1],x[2]?usd(pay*x[2]):'')).join('')}${sm('You pay it on days when the company sells nearly all it can. Happier people get more done.')}
 ${btn(`Take them all to lunch, ${usd(t.length*100)}`,'tmfun|'+k.id,'w',k.fun===S.day||c.funds<t.length*100)}${l?btn('Pick another lead','sheet|tmlead|'+k.id,'w'):''}${btn('Break up this team','tmend|'+k.id,'r')}`};
SH.tmadd = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k)return '';const l=c.team.filter(w=>!w.ld&&w.tm!==k.id),ok=k.job==='do'||doers(c).length>1;return `<h2>Add somebody</h2>${l.length&&ok?list(l.map(w=>row(w.n,`Skill ${w.sk}. ${crewOf(c,w)?'On '+crewN(c,crewOf(c,w)):'Not on a team'}`,'',`tmmv|${k.id}|${c.team.indexOf(w)}`,face({sd:w.sd??seedOf(w.n),fm:w.mood}))).join('')):'<p>There’s nobody to move. Hire somebody first.</p>'}${btn('Back','sheet|tmcrew|'+k.id,'w')}`};
A.tmmv = (id,i) => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id),w=c.team[+i];if(!k||!w||w.ld||inCrew(c,k).length>=CREWN||k.job==='sell'&&!brings(c,w)&&doers(c).length<2)return;toCrew(c,w,k);sheet('tmcrew',k.id)};
A.tmbo = (id,j) => {const k=(S.co.crews||[]).find(k=>k.id==id);if(k&&BONUS[+j])k.bo=+j};
A.tmfun = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k||k.fun===S.day)return;const t=inCrew(c,k);if(c.funds<t.length*100)return;c.funds-=t.length*100;k.fun=S.day;t.forEach(w=>{w.mood=Math.min(100,w.mood+7);w.fed=S.day})};
A.tmend = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k)return A.close();for(const w of inCrew(c,k)){if(k.job==='sell')delete w.log;delete w.tm;delete w.ld}c.crews=c.crews.filter(x=>x!==k);U.sheet=null};
// Tells you which kind of team you are short of
const crewTip = c => {const r=c.rep;if(!r||!canSm(c)||c.team.length<SMMIN)return '';const s=sellers(c).length;return r.want>r.cap*1.15?s?'More people want you than your team can serve. Move somebody from the sales team to a work team, or hire.':'':r.cap>r.want*1.25&&!s?'A sales team could bring in more customers.':''};
