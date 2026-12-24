'use strict';
/* Teachers. Class C and B come with training and money, A wants to see you win first, and S needs the Director to say yes. Only one A or S in a life. */
const TEACH = [
['The Phantom Striker','C','Stealth','You move faster and hit what you aim at.',{spd:1,acc:1,night:2}],
['Titan Breaker','C','Hand to hand','You hit much harder.',{str:2}],
['Forgehand','C','Weapons','You understand every weapon you pick up.',{tac:1,arm:1}],
['Stormseer','C','Tactics and leading','You read a fight before it starts.',{tac:2}],
['Code Red','C','First aid','You heal twice as fast.',{heal:12}],
['Thunderwing','C','Moving fast','Hard to catch, easy to get away.',{spd:2}],
['Wraith Fang','B','Spying','Sharper aim, quicker feet.',{acc:2,spd:1,night:2}],
['Iron Tempest','B','Armor','Much more health, and stronger.',{hp:.8,str:1}],
['Echelon','B','Leading a squad','You and everybody next to you fight smarter.',{tac:3,squad:1}],
['Inferna','B','Heavy weapons','Big weapons feel light.',{str:2,acc:1}],
['Echo Prime','B','Lies and tricks','They never see the real plan.',{tac:3,talk:1}],
['Aegis Sentinel','B','Protecting people','More health, quicker feet. One bullet a day hits your shield.',{hp:.6,spd:1}],
['Rasmus Vex','A','The Director’s Will','You lead a strike team of two. They come to every fight.',{tac:2}],
['The Arc Smith','A','The Arc Forged Arsenal','You make one legendary weapon. You can do it once.',{arm:1}],
['Void Phantom','A','Dimensional Slip','You can leave any fight. Nobody knows where you’ll end up.',{spd:2}],
['The Nameless One','S','Forbidden powers','A Class S power. Nobody will say what it costs.',{str:2}],
['Omega Warden','S','The wall nobody passes','Three times the health and enormous strength. It takes something from you.',{hp:2,str:5}],
['Eclipse Sovereign','S','The mind that sees tomorrow','You think faster than anybody alive, and you see the next two days.',{tac:7}]];
const TCL = {C:[5,10000],B:[10,50000],A:[15,0],S:[20,0]};
const learned = i => S.taught.includes(i), clsT = c => S.taught.some(i=>TEACH[i][1]===c), topT = () => S.taught.some(i=>/[AS]/.test(TEACH[i][1]));
const teachB = k => sum(S.taught||[],i=>TEACH[i][4][k]||0);
APPS.push({id:'learn',ic:'star',n:'Teachers',c:'#14663a',req:'Fighting, Aiming or Intelligence 2',d:'Eighteen people who can teach you to fight. Some of them have to want to.',ok:s=>Math.max(s.skills.Fighting,s.skills.Aiming,s.skills.Intelligence)>=2});
HELP.learn = ['Teachers','Each teacher shows you one way to fight, and it stays with you for life.\n\nClass C takes 5 days and $10,000. Class B takes 10 days and $50,000, and you need to finish a Class C first. Class A takes 15 days and an invitation, which comes after you win 5 fights. Class S takes 20 days, and the Director of Astra Corps has to allow it.\n\nYou can only ever have one teacher from Class A or S.'];
const noTeach = i => {const [,c]=TEACH[i];return learned(i)?'':S.learn?'You’re already training':S.train?'Finish your camp first':c==='B'&&!clsT('C')?'Finish a Class C first':/[AS]/.test(c)&&topT()?'You already had a teacher like this':c==='A'&&S.wins<5?`Win ${pl(5-S.wins,'more fight')} and you’ll be invited`:c==='S'&&!S.perm?'The Director has to allow it':''};
V.learn = () => hd('learn','Teachers',S.learn?`<p>${TEACH[S.learn.i][0]} is training you. ${pl(S.learn.d,'day')} left.</p>`:'<p>Pick somebody to learn from.</p>')+
 (S.learn?sec('',card(`<b class="q">${TEACH[S.learn.i][0]}</b><p>${TEACH[S.learn.i][3]}</p><div class="sbar dk"><i style="width:${Math.max(4,(1-S.learn.d/TCL[TEACH[S.learn.i][1]][0])*100)}%"></i></div>${btn('Stop training','sheet|unlearn','w')}`)):'')+
 (learned(13)&&!S.arcw?sec('',card(`<b class="q">The forge is ready</b><p>One weapon, and it’s yours forever.</p>${btn('Make it','sheet|arcw','yl')}`)):'')+
 ['C','B','A','S'].map(c=>sec('Class '+c,(c==='S'&&!S.perm&&!topT()?card(`<p>The Director decides who gets near these three.</p>${btn('Ask the Director','at|tower|sheet~direct','b',!S.astra||S.permd===S.day)}${S.astra?S.permd===S.day?sm('You already asked today.'):'':sm('Join Astra Corps first.')}`):'')+list(TEACH.map((t,i)=>[t,i]).filter(x=>x[0][1]===c).map(([t,i])=>{const no=noTeach(i);return row(t[0],`${t[2]}. ${no||t[3]}`,learned(i)?'<span class="up">Done</span>':TCL[c][1]?usd(TCL[c][1]):pl(TCL[c][0],'day'),learned(i)||no?'':'sheet|teach|'+i)}).join('')))).join('');
SH.teach = i => {const t=TEACH[i],c=TCL[t[1]];return `<h2>${t[0]}</h2><p>${t[2]}. ${t[3]}</p>${kv('How long',pl(c[0],'day'))}${kv('What it costs',c[1]?usd(c[1]):'Your time')}${/[AS]/.test(t[1])?'<p class="warn in">You can only ever have one teacher from Class A or S.</p>':''}${btn('Start training','teachgo|'+i,'b',!!noTeach(i))}${sm('Put your minifigure next to theirs at night. You can still work during the day.')}`};
A.teachgo = i => {i=+i;if(learned(i)||noTeach(i))return A.close();const f=()=>{S.learn={i,d:TCL[TEACH[i][1]][0]};sheet('say','“Don’t be late”',`${TEACH[i][0]} will train you for ${pl(S.learn.d,'day')}.`)},c=TCL[TEACH[i][1]][1];c?pay(c,'Training with '+TEACH[i][0],f):f()};
SH.unlearn = () => `<h2>Stop training?</h2><p>You’d have to start over, and you don’t get your money back.</p>${btn('Stop','unlearn','r')}${btn('Keep going','close','yl')}`;A.unlearn = () => {S.learn=null;U.sheet=null};
const dirN = () => cl(7-Math.floor(S.wins/4)-Math.floor(S.skills.Debate/5),2,6);
SH.direct = () => `<h2>“Why should I let you?”</h2><p>The Director of Astra Corps has read your whole file. Your wins and your Debate help.</p><p style="margin-top:8px"><b>${rollUp(dirN())} for a yes.</b></p>${dice('directed')}`;
A.directed = v => {v=val(v);if(S.perm||S.permd===S.day)return A.close();S.permd=S.day;if(v<dirN())return sheet('say','“Not yet”',`You rolled a ${v}. Win more fights, or ask again tomorrow.`);S.perm=1;sheet('say','“Don’t make me regret this”',`You rolled a ${v}. You can pick a Class S teacher now.`,'See them','open|learn')};
SH.arcw = () => `<h2>Your weapon</h2><p>It adds 7 to your strength, and nobody can copy it.</p><label for="awn">What do you call it?</label><input id="awn" type="text" maxlength="24" placeholder="The last word" value="${esc(D.awn||'')}" data-d="awn">${btn('Make it','arcgo','yl')}`;
WEAPONS['Arc weapon'] = [0,7,'Legendary. You made it yourself',1];
A.arcgo = () => {if(S.arcw||!learned(13))return A.close();S.arcw=clean(D.awn)||'The last word';S.arms.push('Arc weapon');S.arm='Arc weapon';sheet('say',esc(S.arcw),'It’s still warm. Build it out of bricks and put it in your minifigure’s hand.')};
const strike = () => learned(12)?['Vex One','Vex Two'].map((n,i)=>({n,id:'v'+i,sd:71+i,P:9,k:'',pw:'',up:'',dn:'',hp:110,mx:110,en:0,spd:1,pal:1})):[];
// The Void Phantom's way out: you always get away, and then something happens
const slip = () => {const r=d6();if(r<3){S.hp=Math.max(5,S.hp-20);return 'You came out through a wall. You lost 20 health.'}if(r<5){S.at=any(allB);return `You came out at ${nm(S.at)}.`}if(r===5){S.dirty+=5000;return 'You came out inside somebody’s safe, with $5,000 in your hands. Take it from the bank tray.'}S.hp=100;return 'You came out rested. It felt like a week.'};
function learnMorning(o){const l=S.learn;if(l&&--l.d<=0){S.learn=null;S.taught.push(l.i);const t=TEACH[l.i];o.push(['You finished training with '+t[0]+'.']);mail(t[0],'learn','You’re ready',t[3]+(l.i===13?' Come and make your weapon.':''),[['See it','open|learn']]);if(l.i===15)givePow(mkPow('S',ri(0,POW.S.length-1)),'You were not supposed to have this')}
 if(learned(15)&&Math.random()<.07){S.hp=Math.max(5,S.hp-25);morals(-3);o.push(['Something looked back at you last night. You lost 25 health.'])}
 if(learned(16)&&Math.random()<.05){const k=any(Object.keys(S.skills).filter(k=>S.skills[k]>0));if(k){S.skills[k]--;o.push([`You forgot something. ${k} went down a level.`])}}
 if(S.wins>=5&&!S.seen.ateach){S.seen.ateach=1;mail('A card with no name','learn','You’ve been noticed','Three people would like to teach you. You can only pick one.',[['Meet them',has('learn')?'open|learn':'store|learn']])}}
