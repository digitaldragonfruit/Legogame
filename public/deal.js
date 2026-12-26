'use strict';
/* Talking about a price. Every negotiation about rent, wages, raises and contracts uses this.
   A deal: {k: which DEALS entry finishes it, key: who you're talking to, who, title, buy: 1 when you want the number low,
   post: the price it started at, ask: what they want now, lk: how much they like you, u: what the number counts} */
const DEALS = {};
const unitT = (g,n) => g.u==='%'?n+'%':g.u==='days'?pl(n,'day'):usd(n)+(g.u||''), rnU = (g,n) => g.u==='%'||g.u==='days'?Math.max(1,Math.round(n)):round5(n);
const dirOf = g => g.buy?1:-1;
// How far somebody will move, as a share of the price. Being liked, being good at Debate and an easier game all help.
const flexOf = lk => cl(.01+.14*lk/100+.007*Math.min(12,S.skills.Debate)+rnd(0,.05)-M().deal*.02,.01,.26);
// How much easier or harder a push is, because of how much they like you
const easeOf = lk => lk>=80?2:lk>=60?1:lk<20?-2:lk<40?-1:0;
// Companies, sellers and rivals go by what the city thinks of you, from -1 to 1
const cityEase = () => cl((S.love||0)/100,-1,1), cityRoll = () => S.love>=60?2:S.love>=25?1:S.love<=-60?-2:S.love<=-25?-1:0;
const mayTalk = key => !((S.dlx?.[key]||0)>S.day), noTalk = key => sm('They won’t talk about it for '+pl(S.dlx[key]-S.day,'more day')+'.');
const startDeal = g => {
 g.lk=likeN(g.lk); S.dls??={};S.dlx??={};if(!mayTalk(g.key))return sheet('say','They don’t want to talk','They’re still annoyed. Try again in '+pl(S.dlx[g.key]-S.day,'day')+'.');
 const old=S.dls[g.key];
 // Leaving and coming back the same day carries on where you left off
 if(old&&old.d===S.day&&old.k===g.k){const f=g.post/old.post;Object.assign(g,{lim:old.lim*f,ask:rnU(g,old.ask*f),r:old.r,cool:old.cool,pushed:old.pushed,line:old.line})}
 else{g.ask=rnU(g,g.ask??g.post);g.lim??=g.post*(1-dirOf(g)*flexOf(g.lk));if(dirOf(g)*(g.ask-g.lim)<0)g.lim=g.ask;g.r=0;g.cool=50+g.lk*.45;g.pushed=0;g.line??='“What did you have in mind?”'}
 g.d=S.day;S.dls[g.key]=g;U.dl=g;U.dlp=0;D.dn=g.ask;sheet('deal')};
const dlX = g => rnU(g,Math.max(0,+D.dn||0)), dlFar = (g,x) => dirOf(g)*(g.post-x)/Math.max(1,g.post);
const pushN = (g,x) => Math.max(2,2+Math.ceil(dlFar(g,x)/.07-.001)-easeOf(g.lk)-(S.skills.Debate>=8?1:0)+M().deal);
// Raising a renter's price uses the asking-price chart from the wall: [they agree, meet in the middle, leave]
const pushRow = (g,x) => {const r=rentRow(Math.round(x/g.base*100)),b=cl(easeOf(g.lk),-1,1),a=cl(r[1]+b,0,6),m=cl(r[2],0,6-a);return [a,m,6-a-m]};
LIVE.dl = () => {const g=U.dl;if(!g)return '';const x=dlX(g),f=Math.round(Math.abs(dlFar(g,x))*100),better=dlFar(g,x)>0;
 const say=!better||!f?`That’s ${x===rnU(g,g.post)?'the same as':'worse for you than'} the starting price.`:`That’s ${f}% ${g.buy?'under':'over'} the starting price.`;
 if(g.pushed)return say;if(g.chart){const r=pushRow(g,x);return `${say} If you push: ${r[0]} in 6 they agree, ${r[1]} in 6 you meet in the middle, ${r[2]} in 6 they leave.`}
 const n=pushN(g,x);return `${say} ${n>6?'Pushing won’t get you this much.':'If you push: '+low1(rollUp(n))+'.'}`};
SH.deal = () => {const g=U.dl;if(!g)return '';return `<div class="aph">${face({sd:g.sd??seedOf(g.who),ph:g.ph,fm:g.lk},'lg')}<div><h2>${esc(g.title)}</h2><p class="sm">${esc(g.who)}${g.sub?'. '+esc(g.sub):''}</p></div></div><div class="chat">${g.line}</div>${g.lk>=60?sm('They like you, so this is easier.'):g.lk<40?sm('They don’t like you, so this is harder.'):''}${kv(g.buy?'They want':'They’re offering',unitT(g,g.ask))}<label for="dn">Your offer${g.u==='%'?', in percent':g.u==='days'?', in days':''}</label>${num('dn',g.u==='%'||g.u==='days'?1:Math.max(1,round5(g.post*.05)),'dl','Your offer')}${live('dl')}${U.dlp&&!g.pushed?`<p style="margin-top:12px;font-weight:600">Say it like you mean it, then roll.</p>${dice('dlpush')}${btn('Go back to talking','dlback','w')}`:`${btn('Offer this','dlsend','b')}${g.pushed?'':btn('Push hard, with a die','dlgo','r')}${btn(`Take ${unitT(g,g.ask)}`,'dltake','w')}`}`};
const dealDone = (g,x) => {U.dl=null;delete S.dls[g.key];DEALS[g.k].done(g,x)};
const dealWalk = (g,why) => {U.dl=null;delete S.dls[g.key];S.dlx[g.key]=S.day+3;sheet('say',why||'They walked away','You asked for too much. They’ll talk again in 3 days.');DEALS[g.k].walk?.(g)};
const LINES = {near:['“We’re close. Meet me here.”','“I like where this is going. How about this?”','“Almost. Do this and we shake hands.”'],far:['“You can’t be serious.”','“No. But I can do this.”','“I have bills too, you know.”'],mad:['“You’re wasting my time.”','“Careful. I’m about done with this.”'],last:['“This is my last number.”']};
Object.assign(A,{
 dltake(){const g=U.dl;if(g)dealDone(g,g.ask)},dlgo(){U.dlp=1},dlback(){U.dlp=0},
 dlsend(){const g=U.dl;if(!g)return;const x=dlX(g),d=dirOf(g);D.dn=x;if(d*(x-g.ask)>=0)return dealDone(g,g.ask);
  const past=d*(g.lim-x)/Math.max(1,g.post);g.r++;
  if(past<=0){const far=Math.abs(g.ask-x)/(Math.abs(g.ask-g.lim)||1);if(g.r>=3||Math.random()<1-.75*far)return dealDone(g,x);g.cool-=6;g.ask=rnU(g,g.ask+(x-g.ask)*.5);g.line=any(LINES.near)}
  else{g.cool-=14+past*160;if(g.cool<=0||g.r>6)return dealWalk(g);g.ask=rnU(g,g.ask+(g.lim-g.ask)*.4);g.line=any(g.r>=5?LINES.last:g.cool<30?LINES.mad:LINES.far)}
  if(d*(x-g.ask)>=0)return dealDone(g,x)},
 dlpush(v){const g=U.dl;if(!g||g.pushed)return;v=val(v);const x=dlX(g),d=dirOf(g);U.dlp=0;if(d*(x-g.ask)>=0)return dealDone(g,g.ask);g.pushed=1;
  if(g.chart){const r=pushRow(g,x);if(v<=r[0])return dealDone(g,x);if(v<=r[0]+r[1])return dealDone(g,Math.round((x+g.post)/2));U.dl=null;delete S.dls[g.key];return DEALS[g.k].gone(g,v)}
  const n=pushN(g,x);if(n<=6&&v>=n)return dealDone(g,x);
  g.cool-=v===1?60:30;if(g.cool<=0)return dealWalk(g,`You rolled a ${v}, and they walked away`);g.line=`“No.” You rolled a ${v}, and they didn’t move.`}});
const dealMorning = () => {for(const k in S.dls)if(S.dls[k].d<S.day)delete S.dls[k];for(const k in S.dlx)if(S.dlx[k]<=S.day)delete S.dlx[k]};

/* People who answer an ad. Some have something special about them, and some are hiding something. */
const TRAITS = {
 pm:{perk:{fast:['Fills empty floors fast','“I never have an empty room for more than a day or two.”'],calm:['Keeps renters happy','“People bake me cookies when I leave.”'],handy:['Fixes things for half the price','“I bring my own toolbox.”'],sharp:['Gets 10% more from new renters','“I’ve never taken a first offer in my life.”'],many:['Can handle two extra buildings','“I kept nine buildings straight in my head once.”']},
  flaw:{skim:['Keeps some of the rent','“They said the numbers didn’t match. I don’t want to talk about it.”'],lazy:['Skips half the work','“They wanted me there every single day. Can you believe that?”'],rude:['Renters can’t stand them','“People there were too sensitive.”']}},
 work:{perk:{quick:['Works 25% faster','“They ran out of things for me to do.”'],charm:['Customers talk about them','“People come back and ask for me.”'],glue:['Keeps the whole team in a good mood','“I run the birthday calendar.”'],loyal:['Won’t quit on you','“I stayed at my last job until the doors closed.”']},
  flaw:{slow:['Works 25% slower','“They kept telling me to hurry. You can’t rush me.”'],thief:['Takes money from the register','“There was a thing with the register. It got cleared up. Mostly.”'],drama:['Puts the whole team in a bad mood','“Everybody there was against me.”']}},
 gun:{perk:{dead:['A great shot. +2 strength','“I’ve never needed a second bullet.”'],tough:['Half as likely to die','“I’ve been shot four times. I don’t think about it.”'],medic:['Patches up the team every night','“I was a medic before this.”']},
  flaw:{jumpy:['Shoots before looking. -2 strength','“I got let go for being too quick on the trigger.”'],leak:['Talks to reporters. The city hears everything','“My last boss read about himself in the Daily Bugle. Not my fault.”']}}};
const DULL = {why:['“The place closed down.”','“I wanted something closer to home.”','“They cut everybody’s hours.”','“It was just time to move on.”','“My boss and I didn’t always agree, but it ended fine.”'],best:['“I show up. I do the work.”','“I’m pretty normal, honestly.”','“I learn fast.”','“I’m good with people, I guess.”']};
const traitOf = (job,x,k) => x[k]?TRAITS[job][k][x[k]]:null;
// About a third have a perk and a quarter have a flaw. Flawed people ask for less, special people for more.
const giveTraits = (job,x) => {if(Math.random()<.36)x.perk=any(Object.keys(TRAITS[job].perk));if(Math.random()<.25)x.flaw=any(Object.keys(TRAITS[job].flaw));x.lk=ri(...LIKE0);x.says={why:x.flaw?TRAITS[job].flaw[x.flaw][1]:any(DULL.why),best:x.perk?TRAITS[job].perk[x.perk][1]:any(DULL.best)};x.asked=[];return x};
const traitPay = x => (x.perk?1.15:1)*(x.flaw?.86:1);
// People you see together go by their first name, so two of them shouldn't have the same one
const newName = used => {const l=(used||[]).map(n=>n.split(' ')[0]);let n;do n=any(FN)+' '+any(LN);while(l.includes(n.split(' ')[0])&&Math.random()<.97);return n};
const QS = {why:'Why did you leave your last job?',best:'What are you best at?'};
const askBox = (job,x,a) => `<p class="lab">Ask them something</p>${Object.keys(QS).map(q=>x.asked.includes(q)?`<div class="chat">${x.says[q]}</div>`:btn(QS[q],`${a}|${q}`,'w')).join('')}${x.checked?`<p class="sm"><b>Their last boss says:</b> ${x.checked}</p>`:btn('Call their last boss, $50',`${a}|call`,'w',S.bank<50)}`;
const askThem = (job,x,q) => {if(!x)return;if(q==='call'){if(S.bank<50||x.checked)return;tx('Reference call',-50);const f=traitOf(job,x,'flaw');x.checked=f&&Math.random()<.7?`“${f[0]}. You didn’t hear it from me.”`:f?'“No comment.”':'“Good person. No complaints.”'}else if(QS[q]&&!x.asked.includes(q))x.asked.push(q)};
const knownT = (job,x) => {const p=traitOf(job,x,'perk'),f=x.caught&&traitOf(job,x,'flaw');return (p?kv('Special',p[0]):'')+(f?kv('Problem',f[0]):'')};
