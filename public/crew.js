'use strict';
/* Teams inside a service company, for people who want them. A lead looks after up to 5 workers: teaches them, keeps them happy and settles the small things.
   c.crews = [{id, bo, nm}]. bo = the bonus on a fully booked day, nm = the lead's name.
   Everybody stays in c.team. w.tm = the id of their team, w.ld = what they are good at, only for the lead. Salespeople are not workers, see lead.js */
const CREWN = 6, CREWS = 5; // most people on a team with the lead, and most teams
const LEADS = {
 quick:['Fast','Their team gets more done','Their team gets # more done',.015],
 fine:['Perfectionist','People pay more for their team’s work','People pay # more for their team’s work',.012],
 kind:['People person','Their team is always happy','Their team is always happy, and gets # more done',.006],
 cheap:['Good with money','Their team costs less','Their team costs # less',.025]};
const BONUS = [['No bonus','',0,0],['Small bonus','10% extra pay',.1,2.2],['Big bonus','25% extra pay',.25,4]];
const canCrew = c => canSm(c)&&c.team.length>=SMMIN;
// What somebody would be good at as a lead. Everybody has one thing, and it never changes
const gift = w => w.ld||Object.keys(LEADS)[(w.sd??seedOf(w.n))%4];
const crewOf = (c,w) => w.tm?(c.crews||[]).find(x=>x.id===w.tm):null, inCrew = (c,k) => c.team.filter(w=>w.tm===k.id);
const headOf = (c,k) => k&&c.team.find(w=>w.ld&&w.tm===k.id), leadOf = (c,w) => headOf(c,crewOf(c,w)), loose = c => c.team.filter(w=>!crewOf(c,w));
// How much a lead's gift is worth to everybody on their team, 0 if it is another one
const ldPerk = (c,w,p) => {if(!c.crews?.length)return 0;const l=leadOf(c,w);return l?.ld===p?LEADS[p][3]*l.sk:0};
const paceOf = (c,w) => 1+ldPerk(c,w,'quick')+ldPerk(c,w,'kind'), payOf = (c,w) => w.pay*(1-ldPerk(c,w,'cheap'));
const fineOf = c => c.crews?.length&&c.team.length?sum(c.team,w=>ldPerk(c,w,'fine'))/c.team.length:0;
const crewN = k => (k.nm||'').split(' ')[0]+'’s team', first = w => w.n.split(' ')[0];
const leadPay = w => round5(w.pay*1.25);
const newLead = c => {const sk=cl(4+Math.floor((c.pop[0]||0)/25)+ri(-1,2),4,9),n=newName(c.team.map(w=>w.n));return {id:++S.nid,n,sd:seedOf(n),sk,mood:65,pay:round5(kd(c).pay*(.7+.12*sk)*1.5)}};
const leadCand = c => {if(!c.lc||S.day-c.lcd>=3){c.lcd=S.day;c.lc=[newLead(c),newLead(c)]}return c.lc};
// People without a team go to the smallest one that has room
const fillCrews = c => {for(const w of loose(c)){const k=(c.crews||[]).filter(k=>headOf(c,k)&&inCrew(c,k).length<CREWN).sort((a,b)=>inCrew(c,a).length-inCrew(c,b).length)[0];if(!k){delete w.tm;continue}w.tm=k.id;delete w.ld}};
const putLead = (c,k,w) => {for(const x of inCrew(c,k))delete x.ld;w.ld=gift(w);w.tm=k.id;k.nm=w.n};
// A new team takes people from the big ones when nobody is free
const evenCrews = (c,k) => {for(;;){const b=c.crews.filter(x=>x!==k).sort((a,b)=>inCrew(c,b).length-inCrew(c,a).length)[0];if(!b||inCrew(c,b).length-inCrew(c,k).length<2)return;const w=inCrew(c,b).filter(w=>!w.ld).sort((a,b)=>a.sk-b.sk)[0];if(!w)return;w.tm=k.id}};
// Every morning: a new lead if the old one left, the bonus, one person taught every second day, and a happier team
function crewDay(c,full,cost){
 if(!c.grew&&canCrew(c)&&!c.ceo){c.grew=1;mail(c.n,'business','You’re not that small anymore',`${pl(c.team.length,'person','people')} work at ${c.n} now. You can put them in teams, so a lead takes care of the small things. And ${smCand(c).n} wants to be your sales manager.\n\nYou don’t have to do either.`,[['See your team','co|'+c.id+'|team'],['Meet '+smCand(c).n,'co|'+c.id+'|sales']])}
 if(!c.crews?.length)return;let bon=0,fee=0;
 c.crews=c.crews.filter(k=>inCrew(c,k).length);
 for(const k of c.crews){let l=headOf(c,k);const t=inCrew(c,k),b=BONUS[k.bo||0];
  if(!l){const old=k.nm;l=[...t].sort((a,b)=>b.sk-a.sk)[0];l.pay=leadPay(l);putLead(c,k,l);mail(c.n,'business',l.n+' stepped up',`${old} is gone, so ${l.n} leads the team now, for ${usd(l.pay)} a day.`,[['Meet the team','cotm|'+c.id+'|'+k.id]])}
  if(full&&b[2]){bon+=sum(t,w=>w.pay*b[2]);t.forEach(w=>w.mood=Math.min(100,w.mood+b[3]))}
  for(const w of t)if(l.ld==='kind')w.mood=Math.min(100,Math.max(w.mood,70)+2);else if(w.mood<62)w.mood+=1.5;
  k.did='';if((S.day+k.id)%2)continue;
  const w=t.filter(w=>w!==l&&w.sk<l.sk).sort((a,b)=>a.sk-b.sk)[0],f=w&&trainFee2(w);
  if(w&&c.funds-fee-bon-f>=wage(c)*2){fee+=f;w.sk++;trainPay(c,w);w.mood=Math.min(100,w.mood+4);k.did=first(w)}}
 fillCrews(c);if(bon)cost.push(['Bonuses',bon]);if(fee){const x=cost.find(x=>x[0]==='Training');if(x)x[1]+=fee;else cost.push(['Training',fee])}}
// People on a team go to their lead with small problems. One lead a day comes to you, and so does everybody without a team
const askers = c => {if(!c.crews?.length)return c.team;const l=c.team.filter(w=>w.ld&&crewOf(c,w));return [...(l.length?[l[S.day%l.length]]:[]),...loose(c)]};

/* screens */
const leadP = w => LEADS[gift(w)][2].replace('#',Math.round(LEADS[gift(w)][3]*w.sk*100)+'%');
const crewMood = (c,k) => {const t=inCrew(c,k);return sum(t,w=>w.mood)/Math.max(1,t.length)};
const itsOf = (c,n) => n===1?kd(c).it:kd(c).its||kd(c).it+'s';
const crewRow = (c,k) => {const l=headOf(c,k)||inCrew(c,k)[0],t=inCrew(c,k),m=crewMood(c,k),n=sum(t,w=>w.log?.at(-1)?.[0]||0),y=t.some(w=>w.log?.length);
 return row(crewN(k),`${pl(t.length,'person','people')}, <span class="${m<40?'dn':''}">${low1(moodW(m))}</span>`,y?`${n}<br><small>${itsOf(c,n)} yesterday</small>`:'','sheet|tmcrew|'+k.id,face({sd:l?.sd??seedOf(k.nm),fm:m}))};
const whoPl = c => low1(kd(c).w)+(/crew$/i.test(kd(c).w)?'':'s');
const perRow = (c,w) => row(w.n+(w.ld&&w.tm?', lead':w.lead?', specialist':''),`Skill ${w.sk}. <span class="${w.mood<40?'dn':''}">${moodW(w.mood)}</span>${eachN(c,w)&&'. '+eachN(c,w)}`,usd(payOf(c,w))+'<br><small>a day</small>','sheet|worker|'+c.team.indexOf(w),face({sd:w.sd??seedOf(w.n),fm:w.mood}));
const crewBox = c => {const l=c.crews||[],n=loose(c).length;if(!canCrew(c)&&!l.length)return '';
 if(!l.length)return sec('Teams',card(`<p>Put somebody in charge. They teach the others, keep them happy and take care of the small things, so you don’t have to.</p>${btn('Make a team','sheet|tmlead|0','b')}`));
 return sec('Your teams',list(l.map(k=>crewRow(c,k)).join(''))+(n&&l.length<CREWS?btn('Make another team','sheet|tmlead|0','b'):''))};
// What the lead tells you when you open their team
const leadSay = (c,k) => {const m=crewMood(c,k),r=c.rep;return m<45?'People are tired. A bonus or a good lead makes a big difference.':k.did?`I worked with ${k.did} yesterday. They’re getting good at this.`:!r?'We’re ready. Let’s get to work.':r.want>r.cap*1.1?'We can’t keep up. Hire somebody and I’ll show them how it’s done.':r.cap>r.want*1.25?'It’s been quiet. We have time for more customers.':{quick:'Give us a busy day. We like those.',fine:'We do it right the first time.',kind:'Everybody here gets along. That’s most of the job.',cheap:'Nobody on my team wastes a thing.'}[headOf(c,k)?.ld]||'We’re doing fine.'};
SH.tmcrew = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id),l=headOf(c,k);if(!k||!l)return '';const t=inCrew(c,k),top=l.sk>=10,b=k.bo||0;
 return `<div class="aph">${face({sd:l.sd??seedOf(l.n),fm:l.mood},'lg')}<div><h2>${crewN(k)}</h2><p class="sm">${l.n}, skill ${l.sk}. ${LEADS[l.ld][0]}</p></div></div><div class="chat">“${leadSay(c,k)}”</div><p>${leadP(l)}.</p>
 ${btn(top?first(l)+' is as good as it gets':l.trd===S.day?first(l)+' trained today':`Train ${first(l)}, ${usd(trainFee2(l))}`,'wk|train|'+c.team.indexOf(l),'b',top||l.trd===S.day||c.funds<trainFee2(l))}${btn('Bonus: '+(b?low1(BONUS[b][1]):'none'),'sheet|tmbon|'+k.id,'b')}${btn('Change the lead','sheet|tmlead|'+k.id,'b')}
 <p class="lab">On this team</p>${list([...t].sort((a,b)=>!!b.ld-!!a.ld||b.sk-a.sk).map(w=>perRow(c,w)).join(''))}`};
SH.tmbon = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k)return '';const pay=sum(inCrew(c,k),w=>w.pay);return `<h2>A bonus for ${crewN(k)}</h2><p>They get it on days when you’re almost fully booked. Happy people get more done.</p>${BONUS.map((x,j)=>opt((k.bo||0)===j,`tmbo|${k.id}|${j}`,x[0],x[1],x[2]?usd(pay*x[2]):'')).join('')}${btn('Back','sheet|tmcrew|'+k.id,'w')}`};
SH.tmlead = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id),out=fullW(c);if(!k&&!canCrew(c))return '';
 const own=c.team.filter(w=>!w.ld&&(!k||w.tm===k.id)).sort((a,b)=>b.sk-a.sk).slice(0,5),who=(w,how,i,p)=>row(w.n,`Skill ${w.sk}. ${LEADS[gift(w)][0]}: ${low1(LEADS[gift(w)][1])}`,usd(p)+'<br><small>a day</small>',`tmgo|${k?.id||0}|${how}|${i}`,face({sd:w.sd??seedOf(w.n),fm:w.mood}));
 return `<h2>Who should lead ${k?'them':'the team'}?</h2><p>The better the lead, the more it helps everybody.</p>${own.length?`<p class="lab">People who work for you</p>${list(own.map(w=>who(w,'own',c.team.indexOf(w),leadPay(w))).join(''))}`:''}${out?'':`<p class="lab">People from outside</p>${list(leadCand(c).map((w,i)=>who(w,'out',i,w.pay)).join(''))}`}${k?btn('Break up this team','tmend|'+k.id,'r'):''}`};
A.tmgo = (id,how,i) => {const c=S.co;if(!c||!canSm(c)||how==='out'&&fullW(c))return A.close();
 let k=(c.crews||[]).find(k=>k.id==id);const w=how==='out'?leadCand(c)[+i]:c.team[+i];
 if(!w||how!=='out'&&w.ld||!k&&(!canCrew(c)||(c.crews||[]).length>=CREWS))return A.close();
 const fresh=!k;if(fresh){k={id:++S.nid,bo:0,nm:w.n};c.crews=[...(c.crews||[]),k]}
 if(how==='out'){c.lc=c.lc.filter(x=>x!==w);c.team.push(w)}else{w.pay=leadPay(w);w.mood=Math.min(100,w.mood+12)}
 putLead(c,k,w);const full=inCrew(c,k);if(full.length>CREWN)delete full.filter(x=>!x.ld).sort((a,b)=>a.sk-b.sk)[0].tm;
 if(fresh)for(const x of loose(c).sort((a,b)=>b.sk-a.sk))if(inCrew(c,k).length<CREWN)x.tm=k.id;
 fillCrews(c);if(fresh)evenCrews(c,k);sheet('tmcrew',k.id)};
A.cotm = (id,k) => {A.co(id,'team');U.sheet=['tmcrew',k]};
A.tmbo = (id,j) => {const k=(S.co.crews||[]).find(k=>k.id==id);if(k&&BONUS[+j]){k.bo=+j;sheet('tmcrew',k.id)}};
A.tmend = id => {const c=S.co,k=(c.crews||[]).find(k=>k.id==id);if(!k)return A.close();for(const w of inCrew(c,k)){delete w.tm;delete w.ld}c.crews=c.crews.filter(x=>x!==k);fillCrews(c);U.sheet=null};
