'use strict';
/* Selling to customers: for every kind of salesman, and for freelance car sales.
   A customer asks 3 questions. Your answers and your Debate skill decide which rolls sell it. The Debate chart is the one on the car salesman card. */

// [Debate, winning rolls out of 6]. Cars use CARS in duty.js, which has the same rolls
const SELLT = [[0,2],[2,3],[5,4],[8,4],[11,5],[16,6]];
// How many of your 3 answers were good, and what that does to the winning rolls
const SELLA = [-2,-1,0,1];
// What there is to sell for each row of the chart: [name, price]
const PAPER = [['Paper for a small office',200],['A printer',500],['Desks for a new office',1000],['A copy machine',2500],['A year of paper for the mall',5000],['A year of paper for Town Hall',15000]];
const WARES = {
car:[['A used motorcycle',1000],['A used car',3000],['A small car',5000],['A small convertible',15000],['A race car',50000]],
pet:[['A crab',300],['A dog',1000],['A horse with a saddle',3000],['A snake',5000],['A cow',15000],['A raptor',35000]],
tech:[['Headphones',300],['A tablet',800],['A laptop',1500],['A big TV',3000],['A home cinema',8000],['Screens for a whole office',20000]],
dm:PAPER,
hotel:[['A night in a small room',200],['A weekend in a medium room',500],['A week in a medium room',1000],['A week in a large suite',2500],['A birthday party in the hotel',5000],['A wedding in the hotel',15000]],
flower:[['A huge bouquet',200],['Flowers for a party',500],['Flowers for a restaurant',1000],['Flowers for a wedding',2500],['A garden for a hotel',5000],['Flowers for all of Main Street',15000]],
hall:[['A table at the city fair',200],['A bench with their name on it',500],['A month of ads at the bus stops',1000],['A year of parking on Main Street',2500],['A statue in the park',5000],['A street with their name',15000]],
sanctum:[['A box of candles',200],['A very old book',500],['A crystal ball',1000],['A mirror that talks back',2500],['A rug that floats a little',5000],['A door to somewhere else',15000]]};
// The kinds of customers. The first thing they say tells you what they care about
const BUYERS = {
money:['“Everything costs so much these days.”','“My old one still works, you know.”','“I have to watch what I spend this month.”'],
show:['“My neighbor just got one. Mine has to be better.”','“I want people on Main Street to stop and look.”','“I only buy the best. Ask anybody.”'],
safe:['“I bought one before, and it was a disaster.”','“What if something goes wrong with it?”','“I read all the bad reviews before I came.”'],
rush:['“I have ten minutes.”','“I’m parked out front with the engine on.”','“Can we make this quick?”'],
chat:['“What a lovely day! Have you worked here long?”','“You look just like my nephew. He’s nice too.”','“I was out for a walk, and I thought I’d say hello.”'],
fresh:['“I’ve never bought one of these. Where do I start?”','“My kids told me to get one. I don’t even know why.”','“There are so many kinds. I’m lost already.”']};
// Anybody can ask these. The best answer is the one that fits the customer. bad is wrong for everybody
const CUSTQ = [
{q:'“Why should I buy it from you?”',money:'“Because nobody in the city will beat my price.”',show:'“Because the most famous people in the city come to me.”',safe:'“Because if anything goes wrong, you come back and I fix it.”',rush:'“Because you’ll be out of here in five minutes.”',chat:'“Because I’ll still remember you next year.”',fresh:'“Because I’ll explain it until it all makes sense.”',bad:'“Because I get paid if you do.”'},
{q:'“Why should I get it today?”',money:'“Because today I can give you a discount.”',show:'“Because you’d be the first on your street to have one.”',safe:'“You don’t have to. But if you do, you have 30 days to bring it back.”',rush:'“Because it’s ready right now. Sign here and go.”',chat:'“So you can come by tomorrow and tell me how it went.”',fresh:'“Because I have time today to show you everything.”',bad:'“Because I need one more sale this week.”'},
{q:'“What’s so good about this one?”',money:'“You get the most for your money with this one.”',show:'“Nobody else in the city has one like it.”',safe:'“I’ve sold 40 of these, and not one came back.”',rush:'“It’s the one most people pick. You can stop looking.”',chat:'“My sister has one, and she won’t stop talking about it!”',fresh:'“It’s the simplest one we have.”',bad:'“They’re all pretty much the same.”'},
{q:'“I don’t know. It’s a lot to think about.”',money:'“Let’s work out what it costs you a week.”',show:'“Picture everybody’s face when they see it.”',safe:'“Try it for a day. If you don’t like it, you pay nothing.”',rush:'“Then I’ll make it simple. This one, this price, done.”',chat:'“Sit down with me. I’ll get us some coffee.”',fresh:'“Let’s go through it together, one thing at a time.”',bad:'“You’re thinking too much. Just sign.”'},
{q:'“What would you do if you were me?”',money:'“I’d get the smaller one and keep the difference.”',show:'“I’d get the one people turn around for.”',safe:'“I’d look at the papers first. Here they are.”',rush:'“I’d take this one and get on with my day.”',chat:'“That depends. Tell me a little about yourself.”',fresh:'“I’d start with the easy one. You can get a bigger one later.”',bad:'“I’d buy the most expensive one here.”'},
{q:'“Can you do a little better than that?”',money:'“I can take 5% off. That’s as low as I go.”',show:'“I can get you the special edition. There’s only one.”',safe:'“I can promise you a full year of free help if there’s a problem.”',rush:'“Yes. I’ll do all the paperwork for you later.”',chat:'“For you, yes. You made my morning.”',fresh:'“I can come over and help you get started.”',bad:'“No.”'},
{q:'“My family thinks I shouldn’t.”',money:'“Show them what you’re saving. I’ll write it down for you.”',show:'“Wait until their friends ask to see it.”',safe:'“Tell them it can come back within 30 days.”',rush:'“Call them now. It’ll be ready before you hang up.”',chat:'“Families! Mine is the same. What do they say?”',fresh:'“Bring them in, and I’ll explain it to all of you.”',bad:'“Then don’t tell them.”'},
{q:'“Why does it cost that much?”',money:'“Because the cheap ones cost you more in the end.”',show:'“Because not everybody can have one.”',safe:'“Because every single one is checked twice before we sell it.”',rush:'“Because it’s ready to go. No waiting.”',chat:'“I asked my boss the same thing on my first day!”',fresh:'“Here’s what you’re paying for, in plain words.”',bad:'“That’s just what it costs.”'},
{q:'“Do you have anything else?”',money:'“Yes. There’s one for less right behind you.”',show:'“There’s one in the back we don’t show everybody.”',safe:'“Yes, but this is the one with the fewest problems.”',rush:'“Yes, but this one is right for you, and it’s ready.”',chat:'“Lots! Come on, I’ll walk around with you.”',fresh:'“Yes, but let’s start with just two, so it’s easy to compare.”',bad:'“If you don’t see it, we don’t have it.”'},
{q:'“What happens after I buy it?”',money:'“You never pay anything extra. The price is the price.”',show:'“We put your picture on our wall.”',safe:'“You get my number. If there’s a problem, I pick up.”',rush:'“You leave. I’ll do the rest.”',chat:'“You come back and tell me all about it.”',fresh:'“I show you how everything works before you go.”',bad:'“After that, it’s your problem.”'}];
// Questions about what you sell. The first answer is the good one, whoever asks
const KNOW = {
car:[['“I have three kids. Is the yellow convertible right for me?”','“It only has two seats. Let me show you the family van.”','“Sure, if they squeeze.”','“The kids can take the bus.”'],
['“Does it use a lot of gas?”','“About $50 a day. I’ll write it down for you.”','“It hardly uses any. Trust me.”','“Why, are you going far?”'],
['“What’s that noise?”','“A loose belt. We’ll fix it before you take it home.”','“What noise?”','“That’s the radio.”'],
['“Was it ever in an accident?”','“One small one. Here are the papers.”','“I don’t think so.”','“Does it matter?”'],
['“Can I drive it first?”','“Of course. Here are the keys. I’ll come along.”','“Only after you pay.”','“It drives like any other one.”'],
['“Will you take my old car?”','“Let me look at it, and I’ll make you a fair offer.”','“Nobody wants that thing.”','“Just leave it in the street.”'],
['“Which one is good for a farm?”','“The nice truck. It doesn’t mind mud.”','“The race car. You’ll be done sooner.”','“The limousine. Cows love it.”'],
['“I bring pizza to people. What do I need?”','“A moped. You can park it anywhere.”','“The semi. Think of all the pizza.”','“The monster truck. People will move.”'],
['“I don’t want to pay for gas anymore.”','“Then you want the e-car. It never needs any.”','“Then don’t drive so much.”','“We can paint one green.”'],
['“Are the tires new?”','“Two of them are. I’ll change the other two for you.”','“They’re round.”','“They were new once.”']],
pet:[['“I live in a small apartment. Which pet fits?”','“A fish. It doesn’t need much room.”','“A horse. They sleep standing up.”','“The bear is smaller than it looks.”'],
['“Does it bite?”','“It can, if it’s scared. I’ll show you how to hold it.”','“Only people it doesn’t like.”','“Put your hand in and see.”'],
['“What does it cost to feed it?”','“It eats every day. I’ll write down what that costs.”','“Nothing. It finds its own food.”','“Less, if you forget sometimes.”'],
['“I’m away for work a lot.”','“Then who feeds it? Let’s figure that out first.”','“It won’t notice.”','“Leave a window open.”'],
['“My daughter wants a raptor.”','“How about a dog? They play nicer.”','“Great choice. How fast can she run?”','“Get two, so it isn’t lonely.”'],
['“It looks sad.”','“It just woke up. Sit with it for a minute.”','“That’s just its face.”','“You should see the other ones.”'],
['“Is it healthy?”','“The vet saw it this week. Here’s the note.”','“It was this morning.”','“It’s moving, isn’t it?”'],
['“Can it live with my cat?”','“Let’s have them meet first, and see.”','“For a little while.”','“You’ll find out tonight.”'],
['“What if we don’t get along?”','“Bring it back, and we’ll find it a good home.”','“Let it go in the park.”','“Try being nicer.”'],
['“I want something that guards the house.”','“A big dog, with a bed by the front door.”','“A goldfish. They never close their eyes.”','“A crab. Nobody expects a crab.”']],
tech:[['“Will it work with my old TV?”','“What does the back of it look like? Let’s make sure.”','“Probably.”','“Buy a new TV too.”'],
['“What does this button do?”','“It turns it on. Go ahead, try it.”','“Don’t touch that.”','“It’s in the manual.”'],
['“My grandmother wants to call her family. What does she need?”','“A phone with big buttons. I’ll put the numbers in for her.”','“A gaming computer. It makes calls too.”','“A louder voice.”'],
['“How long does the battery last?”','“About a day. Less if you play games on it.”','“Forever.”','“Long enough.”'],
['“Is it waterproof?”','“Rain is fine. Swimming isn’t.”','“Let’s find out.”','“Everything is, once.”'],
['“Can somebody hack it?”','“They can try. I’ll help you pick a good password.”','“No. That’s impossible.”','“Only if you’re interesting.”'],
['“I only want to check my email.”','“Then you don’t need the big one. This small one is plenty.”','“Then you need our fastest one.”','“People still do that?”'],
['“The last one broke on the first day.”','“I’m sorry. We’ll turn this one on together before you go.”','“What did you do to it?”','“That happens.”'],
['“Why is this TV $500 more than that one?”','“It’s brighter. Stand here and look at both.”','“The box is nicer.”','“Because people pay it.”'],
['“Do I need to pay for the extra plan?”','“Only if you drop things a lot.”','“Yes. Everybody does.”','“I have to say yes.”']],
store:[['“I’m just looking.”','“Take your time. I’m right here if you need me.”','“Great. I’ll walk behind you.”','“Looking is free. Touching isn’t.”'],
['“It’s a gift for my boss.”','“What does your boss like?”','“Get the cheap one. Bosses never check.”','“I’d get mine nothing.”'],
['“I paid more for this last week.”','“You’re right. I’ll give you the difference back.”','“Bad luck.”','“Last week’s was better.”'],
['“The other place said you’d lie to me.”','“Then ask me anything, and check it.”','“They lie more.”','“Who said that? I want names.”'],
['“What if I want ten of them?”','“Then you get a better price. When do you need them?”','“We have three.”','“Why would you?”'],
['“Somebody here told me a lower price.”','“Then we’ll stick to it. What did they say?”','“They don’t work here anymore.”','“Prove it.”'],
['“This isn’t quite what I wanted.”','“Tell me what’s missing, and I’ll see what I can do.”','“You’ll get used to it.”','“It’s exactly what you wanted.”'],
['“Can I change my mind later?”','“Yes, within 30 days. Just keep the receipt.”','“You can try.”','“Nobody ever has.”'],
['“You got my order wrong last time.”','“I’m sorry. Let’s fix that first, and then we’ll talk.”','“That wasn’t me.”','“You should have checked.”'],
['“Do I really need the big one?”','“No. The small one does the same thing for you.”','“Yes. Everybody needs the big one.”','“Need is a strong word.”']]};
const YES3 = ['They smile.','They nod slowly.','They step a little closer.','They put their phone away.'], NO3 = ['They look at the door.','They frown.','They cross their arms.','They check the time.'];

/* who sells what */
const jobT = () => S.job&&S.ji>=0?JOBS[S.ji]?.path[S.jl-1]?.[0]||jobN():'', sells = () => /salesman/i.test(jobT());
const wareK = () => ({'Car salesman':'car','Pet salesman':'pet','Mall toy worker':'tech'}[jobN()]||(WARES[atWork()]?atWork():'dm'));
const sellRow = k => {const d=S.skills.Debate;if(k==='car'){const i=CARS.findLastIndex(c=>c[0]<=d);return i<0?null:[CARS[i][1],WARES.car[i][0],CARS[i][2]]}const i=SELLT.findLastIndex(c=>c[0]<=d);return [SELLT[i][1],...WARES[k][i]]};
const sellCut = () => jobN()==='Car salesman'?[.1,.12,.15,.2][Math.min(3,S.jl)]:/^Head/.test(jobT())?.12:.1;
// The questions asked lately are kept in S.askq, so the same ones don't come back right away
const askNew = (tag,n,m) => {const old=S.askq??=[],all=pick(m,m),l=[...all.filter(i=>!old.includes(tag+i)),...all.filter(i=>old.includes(tag+i))].slice(0,n);l.forEach(i=>old.push(tag+i));return l};
const newBuyer = k => {const t=any(Object.keys(BUYERS)),n=newName(),kn=KNOW[k]?k:'store',mix=l=>pick(l.length,l.length).map(i=>l[i]),two=Object.keys(BUYERS).filter(x=>x!==t);
 const q=[...askNew('s',2,CUSTQ.length).map(i=>['s',i,mix([t,any(two),'bad'])]),...askNew(kn,1,KNOW[kn].length).map(i=>[kn,i,mix([1,2,3])])];S.askq=S.askq.slice(-14);
 return {n,sd:seedOf(n),t,o:any(BUYERS[t]),k,q:mix(q),i:0,ok:0,re:''}};
const sellN3 = (c,x=0) => cl(sellRow(c.k)[0]+x+SELLA[c.ok],1,6);
// w: 'job' at work, 'free' for freelance. Freelance customers called you, so one more roll works
const buyerOf = w => w==='free'?S.flc?.c:inD('sell')?S.duty.c:null;
const sellTalk = (w,c) => {const free=w==='free',r=sellRow(c.k),q=c.q[c.i],head=`<div class="aph">${face({sd:c.sd,fm:c.i?[15,35,50,65,80][cl(2+2*c.ok-c.i,0,4)]:50},'lg')}<div><h2>${c.n}</h2><p class="sm">${free?'Wants you to find them a car':`Looking at: ${low1(r[1])}, ${usd(r[2])}`}</p></div></div>`;
 if(q){const s=q[0]==='s',a=s?CUSTQ[q[1]]:KNOW[q[0]][q[1]];return `${head}<div class="chat">${c.o}</div>${c.re?`<p>${c.re}</p>`:''}<p class="lab">Question ${c.i+1} of 3</p><p style="margin-bottom:10px"><b>${s?a.q:a[0]}</b></p>${q[2].map((x,i)=>opt(null,`sellsay|${w}|${c.i}|${i}`,a[x])).join('')}`}
 const n=sellN3(c,free?1:0),e=SELLA[c.ok];return `${head}<p>${c.re} You gave ${c.ok===3?'3 good answers. That makes it easier.':c.ok?`${pl(c.ok,'good answer')} out of 3.${e<0?' That makes it harder.':''}`:'no good answers. That makes it a lot harder.'}</p><p style="margin-top:8px"><b>${n>5?'Any roll works.':n<2?'Only a 1 sells it.':`On a ${n} or lower, they buy it.`}</b></p>${sm(`With Debate ${S.skills.Debate}, ${r[0]>5?'any roll works':`you sell on a ${r[0]} or lower`}${free?', and one more because they called you':''}. Your answers ${e?`made it ${Math.abs(e)} ${e>0?'better':'worse'}`:'didn’t change it'}.`)}${dice('sellend|'+w)}`};
A.sellsay = (w,at,i) => {const c=buyerOf(w),q=c?.q[c.i];if(!q||c.i!==+at)return;const x=q[2][+i],ok=q[0]==='s'?x===c.t:x===1;if(ok)c.ok++;c.re=any(ok?YES3:NO3);c.i++};
A.sellend = (w,v) => {const c=buyerOf(w);if(!c||c.i<3)return A.close();v=val(v);const free=w==='free',win=v<=sellN3(c,free?1:0),r=sellRow(c.k);
 if(free){const p=S.flc.p,m=S.flc.m;S.flc=null;met();if(!win)return sheet('say','“I’ll think about it”',`You rolled a ${v}. ${c.n} went home without a car, so you didn’t get paid. ${m}`);tx('Car sales',p);return sheet('say','Sold',`You rolled a ${v}. ${c.n} loves the car, and you made ${usd(p)}. ${m}`)}
 if(!win){endD('No sale today.');return sheet('say','“I’ll think about it”',`You rolled a ${v}. They won’t think about it.`)}
 const g=Math.round(r[2]*sellCut());tx('Your part of a sale',g);bossUp(2);endD(`You sold ${low1(r[1])} for ${usd(r[2])}.`);sheet('say','Sold',`You rolled a ${v}. You sold ${low1(r[1])} for ${usd(r[2])} and kept ${usd(g)}.`)};
const sellDuty = q => !q.c?`<h2>Somebody is waiting</h2>${btn('Talk to them','duty','b')}`:sellTalk('job',q.c);
// Freelance: somebody called, and you only get paid if they buy. m is the rest of the message about the day
const flSell = (p,m) => {S.flc={c:newBuyer('car'),p,m};must('flsell')};
SH.flsell = () => S.flc?sellTalk('free',S.flc.c):`<h2>They already left</h2>${btn('OK','flsellx','yl')}`;
A.flsellx = () => {met();A.close()};
