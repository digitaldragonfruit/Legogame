'use strict';
/* Something big happened to you: it fills the screen until you tap it away. The inbox and the morning list still have it too.
   S.bigs waits in line: t is the heading, b what happened (both html), n the money, a the button [label, action], p the picture, id the mail about it. */
const loud = (t,b,x={}) => {S.bigs=[...(S.bigs||[]),{t,b,...x}].slice(-6);ban=null};
// Things in the morning list that are too small for the whole screen, or have their own screen
const MINOR = /sold to a tourist|sold five times as much|you kept them out|Somebody tried to rob your home|in line for coffee|The war came here|^Every building is worth/;
// How to show a line: [the line, a better heading, picture, what to say in place of the line]
const LOUD = [
[/^It was your ticket/,'You won the lottery','mall','Somebody sold you the winning ticket.'],
[/ was kidnapped$/,'','police','The kidnappers want $25,000. You have 3 days. They said not to call the police.'],
[/you had a heart attack/i,'You had a heart attack','hosp','You lived. The surgery wasn’t free.'],
[/^Your heart stopped/,'You had a heart attack','hosp'],
[/jury duty/,'You have jury duty','hall','It takes all day, so you can’t work today. Lunch is free.'],
[/^A cousin|great aunt/,'You inherited money','bank'],
[/caught the flu/,'You caught the flu','hosp','Get pills at the hospital.'],
[/^Hackers/,'You were hacked','bank','They got into your bank account.'],
[/^You found a piece/,'You found a space rock','park','You sold it before anybody could ask where you got it.'],
[/^You put the raptor/,'You caught the raptor','jungle'],
[/^It bit you/,'A raptor bit you','jungle','You lost 30 health. The hospital sent a bill.'],
[/part with lines|past the camera/,'You’re in a movie','cinema'],
[/ was in the crash$/,'','garage','Eleven cars and a hot dog stand. Yours needs repairs.'],
[/mystery box/,'You found a mystery box','tech','There was money in it.'],
[/moving up tomorrow/,'You’re getting promoted','dunder','You start your new job tomorrow.'],
[/^The police think/,'You’re accused of murder','police','You have to go to court.'],
[/^They took your|Home robbery|robbed your home/,'Your home was robbed','homealone'],
[/mugged/,'You were mugged','bank','You’re badly hurt. Go to the hospital.'],
[/^Half of your money/,'The bank was robbed','bank','Half of your money was in that vault, and it’s gone.'],
[/bounty hunter|bounty on you/,'','police'],
[/^SWAT/,'','police'],
[/free ticket/,'','jungle'],
[/^You’re bald/,'','mall'],
[/surgery went wrong/,'','hosp'],
[/ was stolen$| died in the night$/,'','park'],
[/^Your phone blew up/,'','tech'],
[/^You were drafted/,'','hall'],
[/Avengers/,'','tower'],
[/want to hire you$/,'','books'],
[/having a baby/,'','hosp'],
[/weren’t supposed to see/,'','bakery'],
[/^Fire damage/,'One of your buildings burned','main'],
[/^Earthquake/,'An earthquake hit your buildings','main','You paid for the repairs.'],
// The rest are not events. They come from other parts of the morning
[/fired you\.$|so you were fired/,'You were fired','dunder'],
[/ left you$/,'','main'],
[/broke into your place/,'Your home was robbed','homealone'],
[/found stolen things/,'The police searched your home','police'],
[/raided your lab/,'The police raided your lab','police'],
[/^You were thrown out/,'You were thrown out','main'],
[/passed out from hunger/,'You passed out from hunger','hosp'],
[/food made you sick/,'You’re sick','hosp'],
[/You won’t last another/,'You’re starving','market'],
[/ is home/,'','main']], LOUDEV = LOUD.findIndex(l=>l[0].test('X fired you.'));
// Turns one happening into a screen. l is its lines, m the mail that came with it, s what the news said
const loudL = (l,m,s) => {const x=LOUD.find(x=>l.some(y=>x[0].test(y[0]))),t=l[0][0],i=t.indexOf('. '),own=x?.[1],head=own||(i>0?t.slice(0,i):t).replace(/\.$/,''),dot=t=>/[.!?”]$/.test(t)?t:t+'.';
 const b=[...(x?.[3]?[x[3]]:own?[t]:i>0?[t.slice(i+2)]:[]),...l.slice(1).map(y=>y[0].replace(/^Home robbery(\. |$)/,''))].filter(Boolean).map(dot);if(m&&!/ was kidnapped$/.test(t))b.push(esc(m.b.replace(/\n\nThe case is in your Courtroom app\.$/,'')));else if(b.length<1&&s)b.push(esc(s));
 loud(head,b.join('\n\n'),{n:sum(l,y=>y[1]||0),a:m?.a?.[0],p:x?.[2],id:m?.id})};
// Runs something and shows it on the whole screen if it happened to you. o is the morning list
const loudly = (f,o,s) => {const l=[],id=S.nid;f(l);o.push(...l);const big=l.filter(y=>!MINOR.test(y[0]));if(big.length&&!S.dead&&!S.ended)loudL(big,S.inbox.find(m=>m.id>id&&m.a),s)};
// What already happened this morning that isn't an event
const loudList = o => {for(const y of o)if(LOUD.slice(LOUDEV).some(x=>x[0].test(y[0])))loudL([y])};
const loudOn = () => !!S.bigs?.length&&!S.dead&&!S.ended&&!S.ff&&!inCrime();
const loudView = () => {const x=S.bigs[0],a=x.a&&!(x.a[1]==='sheet|kidn'&&!S.kidn)?x.a:null;
 return `<div class="full loud" role="dialog" aria-modal="true" style="background-image:url(img/${x.p||'main'}.webp)"><div class="in"><span class="day">Day ${S.day}</span><h2>${x.t}</h2>${x.n?`<b class="amt ${x.n<0?'neg':''}">${x.n<0?'−':'+'}${usd(Math.abs(x.n))}</b>`:''}${x.b?`<p>${x.b}</p>`:''}${a?btn(a[0],'loudok|1','yl')+btn('Later','loudok','w'):btn('OK','loudok','yl')}</div></div>`};
// "Deal with it" keeps what was open, usually the morning list, and it comes back afterwards
A.loudok = go => {const x=S.bigs?.shift();if(!x)return;const m=S.inbox.find(m=>m.id===x.id);if(m)m.r=1;if(go&&x.a){if(U.sheet)(U.back||=[]).push(U.sheet);U.sheet=null;run(x.a[1])}};
const goBack = () => {if(!U.sheet&&U.back?.length)U.sheet=U.back.pop()};
