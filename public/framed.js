'use strict';
/* Somebody framed you for murder: finding out who, and getting them back.
   S.frm: id is the person who did it, sus the people it could be, clr the ones you’ve ruled out, cid the case,
   known once you know, did the day you last tried each thing, done how it ended. The person is a normal one from S.people. */
const LIE = /^Somebody lied about you/;
const frP = () => {const p=S.frm&&!S.frm.done&&per(S.frm.id);return p&&!p.gone?p:null};
// A game where it happened before this file existed still has the case, or the lawyer’s mail about it
const frOld = () => !S.frm&&(S.cases.some(k=>k.ev.some(e=>LIE.test(e[0])))||S.inbox.some(m=>/^Somebody told the police you did it/.test(m.b)));
// Why somebody would do it. Empty for a stranger, who did it themselves and needed somebody to blame
const frWhy = p => S.wrong.find(w=>w.pid===p.id||w.n===p.n)?.why||(p.met&&p.tr<=-15?'They can’t stand you':'');
const frStart = cid => {
 const old=frP();if(old&&S.frm.known){S.frm.cid=cid;S.frm.again=1;clearLie();return}
 const free=p=>!p.gone&&!heldP(p)&&p.id!==S.spouse&&p.id!==S.dating;
 // People you’ve wronged who were only a name until now
 for(const w of S.wrong.slice(0,3))if(!w.pid&&FN.includes(w.n.split(' ')[0])&&!S.people.some(p=>p.n===w.n))newPerson({n:w.n});
 const mad=S.people.filter(p=>free(p)&&frWhy(p)),who=mad.length&&Math.random()<.75?any(mad):any(S.people.filter(p=>free(p)&&!p.met))||newPerson();
 const l=[...mad,...S.people.filter(p=>free(p)&&!p.met)].filter((p,i,a)=>p!==who&&a.indexOf(p)===i).slice(0,2);while(l.length<2)l.push(newPerson());
 S.frm={id:who.id,cid,sus:[who,...l].map(p=>p.id).sort((a,b)=>a-b),clr:[],did:{},known:0,done:''}};
const framed = o => {if(!itsMe()||S.jail)return;const k=startCase({role:'accused',title:'Murder',vs:'Lego City Police',ev:[['Somebody lied about you',2]],jail:30});if(!k)return;frStart(k.id);
 lawyer(S.frm.again?`${per(S.frm.id).n} told the police you did it, again. We know who they are now, so the police can’t use it.`:'Somebody told the police you did it. You didn’t, so let’s prove it.\n\nFind out who lied, and the police can’t use it anymore. Tap “Find out who did it” in the case.',k);o.push(['The police think you did it. You have to go to court.'])};
const clearLie = () => {const k=S.cases.find(k=>k.id===S.frm.cid&&!k.done)||S.cases.find(k=>!k.done&&k.ev.some(e=>LIE.test(e[0])));if(!k)return 0;const n=k.ev.length;k.ev=k.ev.filter(e=>!LIE.test(e[0]));return n>k.ev.length};
// One clue rules somebody out. When only one is left, that’s who it was
const frClue = () => {const f=S.frm,l=f.sus.filter(i=>i!==f.id&&!f.clr.includes(i)&&per(i)),x=any(l);if(x)f.clr.push(x);
 const t=x?`${per(x).n} was at ${nm(any(['cinema','bar','hotel','cpizza']))} all night. Somebody took a picture. It wasn’t them.`:'';
 if(l.length>1)return [t,0];const p=per(f.id);f.known=1;f.why=frWhy(p);p.met=1;p.kn=Math.max(2,p.kn);p.tr=Math.min(p.tr,-70);p.love=0;if(!has('connect')){S.apps.push('connect');dropId='connect'}
 const c=clearLie();return [`${t?t+'\n\n':''}So it was ${p.n}. ${f.why?`They remember this about you: ${low1(f.why)}.`:'They did it themselves, and they needed somebody to blame.'} They’re your enemy now.${c?'\n\nThe police can’t use the lie in court anymore.':''}`,1]};
const FRWAY = {
water:['Look around by the water','anton','Intelligence',0,'Where they found the body'],
bar:['Buy people drinks and listen','bar','Social',100,'Somebody always talks'],
cop:['Pay an officer to show you the file','police','',2000,'It says who called them']};
const frNeed = k => FRWAY[k][2]?cl(5-Math.floor(S.skills[FRWAY[k][2]]/3),2,6):3;
const susRow = i => {const p=per(i),f=S.frm,c=f.clr.includes(i);return p?row(p.n,c?'It wasn’t them':`${p.j}. ${frWhy(p)||'Seen near the water that night'}`,c?'Ruled out':'','',face(p)):''};
A.framer = () => {if(frOld())frStart(S.cases.find(k=>k.ev.some(e=>LIE.test(e[0])))?.id||0);if(!frP())return sheet('say','It’s over','Nobody is out there lying about you anymore.');sheet('framer')};
SH.framer = () => {const p=frP(),f=S.frm;if(!p)return '';if(f.known)return frBack(p);
 return `<h2>Who framed you?</h2><p>It was one of these three. Every clue rules one out.</p><div class="list bx">${f.sus.map(susRow).join('')}</div><p class="lab">Look for a clue</p>${Object.entries(FRWAY).map(([k,w])=>opt(null,`at|${w[1]}|sheet~frlook~${k}`,w[0],f.did[k]===S.day?'You did this today':`${w[4]}. ${rollUp(frNeed(k))}`,w[3]?usd(w[3]):'Free',f.did[k]===S.day||S.bank<w[3]||w[3]&&S.frozen)).join('')}${sm('You can do each one once a day. A private detective who works for you looks every night.')}`};
SH.frlook = k => {const w=FRWAY[k];if(!w||!frP()||S.frm.known||S.frm.did[k]===S.day)return `<h2>Nothing more here today</h2>${btn('OK','close','yl')}`;return `<h2>${w[0]}</h2><p><b>${rollUp(frNeed(k))} to find a clue.</b>${w[2]?` Your ${w[2]} ${S.skills[w[2]]} helps.`:''}${w[3]?` It costs ${usd(w[3])} either way.`:''}</p>${dice('frlooked|'+k)}`};
A.frlooked = (k,v) => {v=val(v);const w=FRWAY[k],f=S.frm;if(!w||!frP()||f.known||f.did[k]===S.day||w[3]&&(S.bank<w[3]||S.frozen))return A.close();f.did[k]=S.day;if(w[3])tx(k==='bar'?'Drinks for everybody':'A gift for an officer',-w[3]);passT(30);
 if(v<frNeed(k))return sheet('say','Nothing',`You rolled a ${v}. ${{water:'Only footprints, and the tide got most of them.',bar:'Everybody heard something, and none of it matched.',cop:'They took the money and said the file was missing.'}[k]}`,'Try something else','framer');
 const [t,done]=frClue();sheet('say',done?'You know who it was':'That’s one less',`You rolled a ${v}. ${t}`,done?'Get them back':'Keep looking','framer')};
// A private detective who works for you looks every night. The advanced one always finds something
const frDetect = (h,o) => {if(!frP()||S.frm.known||h.k[0]!=='A'&&Math.random()<.5)return;const [t,done]=frClue();o.push([`${h.n} found a clue about who framed you.${done?` It was ${per(S.frm.id).n}.`:''}`]);mail(h.n,'connect',done?'I know who framed you':'I ruled somebody out',t,[[done?'Get them back':'See who’s left','framer']])};
function framedMorning(){if(!frOld())return;frStart(S.cases.find(k=>k.ev.some(e=>LIE.test(e[0])))?.id||0);mail('Dana Whitlock, lawyer','inbox','Somebody lied about you','Somebody told the police you killed a person, and you didn’t. I have three names. It was one of them.',[['Find out who did it','framer']])}
/* getting them back */
const frFoe = p => {const w=p.pow||{},P=Math.max(4+Math.round(p.lv/2)+(p.pow?ABIL[p.pow.c]:0),Math.round(myPow()*.6));return {...foeF([p.n,P,w.k||'',w.n||'',w.up||'',w.dn||'']),sd:p.sd,ph:p.ph}};
const frBack = p => {const f=S.frm,n=fnOf(p),sued=f.did.sue,h=f.did.fight===S.day,b=f.did.plant===S.day;
 return `<div class="aph">${face(p,'lg')}<div><h2>${p.n}</h2><p class="sm">Your enemy. ${f.why?'They remember: '+low1(f.why):'They did it, and blamed you'}.</p></div></div><p>${n} is at ${nm(p.at)} today. Until you deal with them, they might come after your money or your name.</p><p class="lab">Get them back</p>`+
 opt(null,'frsue','Take them to court',sued?S.cases.some(k=>k.frm)?'The case is in Courtroom':'You lost that case':'If you win, they pay you $20,000 and go to jail','',sued)+
 opt(null,`at|${p.at}|frfight`,'Go and fight them',h?'You did this today':oddsW([meF()],[frFoe(p)])+(M().start>1?'. Losing can kill you on this mode':''),'',h)+
 opt(null,'at|anton|sheet~frplant','Frame them back',b?'You did this today':`${rollUp(frPlant())}. On a 1, you get caught`,'',b)+
 opt(null,'frhunt','Send a bounty hunter',S.hhunt?'Your hunter is busy':'From $3,000. They disappear, if it works','',!!S.hhunt)+
 opt(null,'frlet','Let it go','They leave you alone, and you feel better about yourself')};
const frEnd = (how,gone) => {const p=per(S.frm.id);S.frm.done=how;if(!p)return;if(gone){p.gone=1;p.met=0}else p.tr=Math.max(p.tr,-20)};
A.frsue = () => {const p=frP();if(!p||!S.frm.known||S.frm.did.sue)return A.close();S.frm.did.sue=S.day;const k=startCase({role:'accuser',title:'Lying to the police',vs:p.n,ev:[['They told the police you did it',3]],win:20000,frm:1});lawyer(`${p.n} lied to the police about you. I’d love to ask them about it in front of a judge.`,k);A.kase(k.id)};
// You won in court. Called with the verdict
const frWon = () => {const p=frP();if(!p)return '';frEnd('court',1);headline(p.n+' goes to jail','They lied about '+S.name+'.');return ` ${p.n} is going to jail.`};
A.frfight = () => {const p=frP();if(!p||!S.frm.known||S.frm.did.fight===S.day)return A.close();S.frm.did.fight=S.day;fight({t:'You found '+p.n,why:'“I can explain.”',foes:[frFoe(p)],pals:teamPals(),end:'framer',x:{where:nm(p.at)}})};
FEND.framer = (w,how) => {const p=frP();if(!p)return;const n=fnOf(p);
 if(w==='win'){if(how==='kill'){frEnd('kill',1);S.stars=Math.min(5,S.stars+1);headline(p.n+' was found dead','Police are asking who had a reason.');return sheet('say',n+' is gone','They won’t lie about anybody again. This time you really did it, so you have one more wanted star.')}
  if(how==='cops'){frEnd('jail',1);headline(p.n+' confesses','“I made the whole thing up.”');return sheet('say',n+' told the police everything','They’re in the back of a police car, and everybody knows you didn’t do it.')}
  frEnd('beat');return sheet('say','They won’t try that again',`${n} promised to stay away from you, and they looked like they meant it.`)}
 if(w==='talk'){const g=p.lv*500;frEnd('talk');tx(n+' said sorry',g);return sheet('say','“I’m sorry. I was scared.”',`${n} gave you ${usd(g)} to make up for it. They’ll leave you alone.`)}
 sheet('say',w==='run'?'You got away':n+' walked away',w==='run'?'They’re still out there. You can try again tomorrow.':'They’re still your enemy. '+bed)};
const frPlant = () => cl(5-Math.floor(S.skills.Intelligence/4),2,6);
SH.frplant = () => {const p=frP();if(!p||!S.frm.known||S.frm.did.plant===S.day)return `<h2>Not today</h2>${btn('OK','close','yl')}`;return `<h2>Frame ${fnOf(p)}</h2><p>You leave their jacket where the body was, and call the police.</p><p style="margin-top:8px"><b>${rollUp(frPlant())} and they get arrested. On a 1, the police catch you doing it.</b> Your Intelligence ${S.skills.Intelligence} helps.</p>${dice('frplanted')}`};
A.frplanted = v => {v=val(v);const p=frP();if(!p||!S.frm.known||S.frm.did.plant===S.day)return A.close();S.frm.did.plant=S.day;morals(-6);passT(30);
 if(v===1){const k=startCase({role:'accused',title:'Planting evidence',vs:'Lego City Police',ev:[['Caught at the scene',3]],jail:8});lawyer('They found you by the water, holding somebody else’s jacket.',k);return sheet('say','“What’s that you’ve got there?”',`You rolled a 1. An officer was already there.${k?' You’re going to court.':''}`,'OK','close','r')}
 if(v<frPlant())return sheet('say','Nobody noticed it',`You rolled a ${v}. A seagull took the jacket. You can try again tomorrow.`);
 frEnd('plant',1);headline(p.n+' arrested for murder','Police found a jacket by the water.');sheet('say','Now they know how it feels',`You rolled a ${v}. The police took ${p.n} away this afternoon.`)};
A.frhunt = () => {const p=frP();if(!p)return A.close();D.hhi=huntT().findIndex(t=>t.id===p.id);sheet('hunter')};
A.frlet = () => {if(!frP())return A.close();frEnd('let');morals(5);sheet('say','You let it go','They’ll wonder about it for years.')};
// The box in Courtroom and Connections that leads here. k is the case on the screen
const frBox = k => {const old=frOld(),p=frP();if(!old&&!p||k&&!(k.id===S.frm?.cid||k.ev.some(e=>LIE.test(e[0]))))return '';return p&&S.frm.known?sec('Your enemy',list(row(p.n,'They framed you for murder','Get them back','framer',face(p)))):sec('Somebody framed you',card(`<p>${k?'Find out who lied, and the police can’t use it.':'Somebody told the police you killed a person.'}</p>${btn('Find out who did it','framer','r')}`))};
