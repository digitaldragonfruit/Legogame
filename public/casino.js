'use strict';
/* The casino in the back room of the hideout. You buy chips with cash at the door, play, and trade them back when you leave.
   Everything is in S.cas, so a hand waits for you if you close it: ch = chips in your hand, src = where the money for them came from,
   shoe = the blackjack cards, b = a blackjack round, tb = who sits at the Hold'em tables today, h = a Hold'em hand.
   Skills: Debate for bluffing, Social for reading people, Intelligence for counting cards. */

// [name, small blind, big blind, what everybody else brings]
const TABLES = [['The small table',50,100,2000],['The middle table',200,400,10000],['The big table',500,1000,30000]];
// Who plays Hold'em here. loose: how weak a hand they still play. ag: how often they bet. bl: how often they bluff. eye: 1 when they're hard to fool
const REGS = [
{n:'Knuckles Malone',w:'Bets big, thinks later',loose:.05,ag:.8,bl:.2,eye:0},
{n:'Quiet Ines',w:'Hard to fool',loose:-.03,ag:.6,bl:.06,eye:1},
{n:'Lucky Pete',w:'Plays almost anything',loose:.09,ag:.4,bl:.1,eye:0},
{n:'The Bookkeeper',w:'Hard to fool, never in a hurry',loose:-.05,ag:.5,bl:.03,eye:1},
{n:'Aunt Dolores',w:'Smiles when she bluffs. She smiles a lot',loose:.02,ag:.6,bl:.24,eye:0},
{n:'Sleepy Joe Marsh',w:'Only wakes up for good cards',loose:-.06,ag:.7,bl:.02,eye:0},
{n:'Two Coats',w:'Hates to fold',loose:.12,ag:.3,bl:.06,eye:0},
{n:'Professor Finch',w:'Hard to fool, talks about math',loose:0,ag:.65,bl:.12,eye:1},
{n:'Little Marta',w:'Bets when you look away',loose:.03,ag:.7,bl:.18,eye:0}];
const BJMAX = 5000, BJDAY = 20000;

/* cards: 0 to 51. The rank is c>>2, from 0 for a 2 to 12 for an ace. The suit is c&3 */
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'], RANKN = ['2s','3s','4s','5s','6s','7s','8s','9s','10s','jacks','queens','kings','aces'];
const HANDN = ['High card','A pair','Two pair','Three of a kind','A straight','A flush','A full house','Four of a kind','A straight flush'];
const cardMix = decks => {const l=Array.from({length:52*decks},(_,i)=>i%52);for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const straightTop = m => {for(let t=12;t>3;t--)if((m>>t-4&31)===31)return t;return (m&4111)===4111?3:-1};
// The best 5 of up to 7 cards, as one number. A higher number wins, and the same number splits
const handScore = cs => {const n=Array(13).fill(0),s=[0,0,0,0],sm=[0,0,0,0];let m=0;for(const c of cs){const r=c>>2,u=c&3;n[r]++;s[u]++;sm[u]|=1<<r;m|=1<<r}
 const out=(k,l)=>[0,1,2,3,4].reduce((t,i)=>t*16+(l[i]??0),k),f=s.findIndex(x=>x>4),tops=(k,not=[])=>{const l=[];for(let r=12;r>=0&&l.length<k;r--)if(n[r]&&!not.includes(r))l.push(r);return l};
 if(f>=0){const t=straightTop(sm[f]);if(t>=0)return out(8,[t])}
 const by=[[],[],[],[],[]];for(let r=12;r>=0;r--)by[n[r]].push(r);const [,,two,three,four]=by;
 if(four.length)return out(7,[four[0],...tops(1,[four[0]])]);
 if(three.length&&(three.length>1||two.length))return out(6,[three[0],Math.max(three[1]??-1,two[0]??-1)]);
 if(f>=0){const l=[];for(let r=12;l.length<5;r--)if(sm[f]>>r&1)l.push(r);return out(5,l)}
 const t=straightTop(m);if(t>=0)return out(4,[t]);
 if(three.length)return out(3,[three[0],...tops(2,[three[0]])]);
 if(two.length>1)return out(2,[two[0],two[1],...tops(1,two.slice(0,2))]);
 if(two.length)return out(1,[two[0],...tops(3,[two[0]])]);
 return out(0,tops(5))};
const handCat = v => Math.floor(v/16**5);
const handName = cs => {const v=handScore(cs),k=handCat(v),a=Math.floor(v/16**4)%16,b=Math.floor(v/16**3)%16;return k===0?`${RANKS[a]==='A'?'Ace':['Jack','Queen','King'][a-9]||RANKS[a]} high`:k===1?`A pair of ${RANKN[a]}`:k===2?`Two pair, ${RANKN[a]} and ${RANKN[b]}`:k===3?`Three ${RANKN[a]}`:k===7?`Four ${RANKN[a]}`:HANDN[k]};
// How often these cards win against n people who could have anything
const winOdds = (c,board,n,runs=140) => {const used=new Set([...c,...board]),left=[];for(let i=0;i<52;i++)if(!used.has(i))left.push(i);let w=0;const need=5-board.length+2*n;
 for(let g=0;g<runs;g++){for(let i=0;i<need;i++){const j=i+Math.floor(Math.random()*(left.length-i));[left[i],left[j]]=[left[j],left[i]]}const b=[...board,...left.slice(2*n,need)],me=handScore([...c,...b]);let tie=1,ok=1;for(let k=0;k<n;k++){const v=handScore([left[2*k],left[2*k+1],...b]);if(v>me){ok=0;break}if(v===me)tie++}if(ok)w+=1/tie}
 return w/runs};

/* Texas Hold'em. h.p[0] is you. bet = this round of betting, tot = the whole hand, out = folded, h.q = who still has to act */
const potOf = h => sum(h.p,p=>p.tot), inHand = h => h.p.filter(p=>!p.out), callN = (h,i) => Math.min(h.cur-h.p[i].bet,h.p[i].st);
const betIn = (p,n) => {n=Math.min(n,p.st);p.st-=n;p.bet+=n;p.tot+=n};
const orderFrom = (h,i) => {const l=[];for(let k=1;k<=h.p.length;k++){const j=(i+k)%h.p.length;if(!h.p[j].out&&h.p[j].st>0)l.push(j)}return l};
const newHand = (t,seats,btn) => {const d=cardMix(1),[,sb,bb]=TABLES[t],h={t,deck:d,board:[],p:seats.map(s=>({...s,s0:s.st,bet:0,tot:0,out:0,c:[d.pop(),d.pop()],say:''})),btn:btn%seats.length,cur:bb,mr:bb,ag:-1,rs:0,log:[],say:null,over:0};
 const n=h.p.length,s=n===2?h.btn:(h.btn+1)%n,b=(s+1)%n;betIn(h.p[s],sb);betIn(h.p[b],bb);h.p[s].say='Small blind';h.p[b].say='Big blind';h.q=orderFrom(h,b);return h};
// The most anybody can still match, so nobody bets chips that can't be called
const topBet = (h,i) => Math.min(h.p[i].bet+h.p[i].st,Math.max(...h.p.filter((p,j)=>j!==i&&!p.out).map(p=>p.bet+p.st)));
const minBet = (h,i) => Math.min(topBet(h,i),h.cur+h.mr);
const actHand = (h,i,k,to=0) => {const p=h.p[i],who=i?p.n:'You',c=callN(h,i);
 if(k==='raise'){to=Math.round(cl(to,minBet(h,i),topBet(h,i))/50)*50;if(to<=h.cur)k='call'}
 if(k==='fold'){p.out=1;p.say='Folded'}
 else if(k==='call'){betIn(p,c);p.say=c?p.st?'Called':'All in':'Checked'}
 else{const first=!h.cur;h.mr=Math.max(h.mr,to-h.cur);h.cur=to;betIn(p,to-p.bet);h.ag=i;h.rs++;h.q=orderFrom(h,i).filter(j=>j!==i);p.say=p.st?(first?'Bet ':'Raised to ')+usd(to):'All in, '+usd(to)}
 h.log.push(who+' '+low1(p.say)+(k==='call'&&c?' '+usd(c):'')+'.')};
// What a bet of yours does to them: a good story scares them, a bad one makes them curious
const fear = (h,deb) => {const s=h.say;let f=.008*deb;if(s?.k==='strong')f+=s.ok?(s.st===h.board.length?.42:.2):-.12;if(s?.k==='weak')f+=s.ok?-.17:.1;return f};
const thinkHand = (h,i,deb) => {const p=h.p[i],r=REGS[p.r],n=inHand(h).length-1,c=callN(h,i),pot=potOf(h),fair=1/(n+1),e=winOdds(p.c,h.board,n)+rnd(-.04,.04);
 const size=c/Math.max(1,pot-c),scared=c?(h.board.length?.05+.09*Math.min(1.5,size):.03*Math.min(3,h.rs))+(h.ag===0?fear(h,deb):0):0,v=e-scared+r.loose*.5;
 const to=()=>{const x=h.cur+Math.max(h.mr,Math.round(pot*rnd(.5,.9)/50)*50);return x>p.bet+p.st*.6?p.bet+p.st:x},baited=h.say?.k==='weak'&&h.say.ok&&!h.p[0].out;
 if(c){if(h.rs<4&&v>fair+.24*(1-fair*.4)&&Math.random()<r.ag+.2)return ['raise',to()];if(v>c/(pot+c)*(h.board.length?1:.62))return ['call'];if(h.rs<2&&h.ag!==0&&Math.random()<r.bl*.3)return ['raise',to()];return ['fold']}
 if(v>fair+.13&&Math.random()<r.ag+.15||Math.random()<r.bl*(n===1?1:.5)+(baited?.25:0))return ['raise',to()];return ['call']};
const payHand = h => {const l=inHand(h),best=new Map(l.map(p=>[p,l.length>1?handScore([...p.c,...h.board]):0]));let prev=0,left=potOf(h);const lv=[...new Set(l.map(p=>p.tot))].sort((a,b)=>a-b);
 lv.forEach((x,k)=>{const pot=k===lv.length-1?left:sum(h.p,p=>Math.max(0,Math.min(p.tot,x)-prev));left-=pot;prev=x;const c=l.filter(p=>p.tot>=x),top=Math.max(...c.map(p=>best.get(p))),w=c.filter(p=>best.get(p)===top),each=Math.floor(pot/w.length/50)*50;w.forEach((p,i)=>{p.st+=each+(i?0:pot-each*w.length);if(c.length>1||l.length===1)p.won=1})});
 h.show=l.length>1?1:0;h.over=1};
// Plays on until it's your turn or the hand is over
const playHand = (h,deb) => {for(let g=0;g<500&&!h.over;g++){
 if(inHand(h).length<2){payHand(h);break}
 if(h.q.length){const i=h.q[0],p=h.p[i];if(p.out||!p.st||!callN(h,i)&&!inHand(h).some(x=>x!==p&&x.st>0)){h.q.shift();continue}if(!i)return;h.q.shift();actHand(h,i,...thinkHand(h,i,deb));continue}
 if(h.board.length>4){payHand(h);break}
 h.board.push(...h.deck.splice(-(h.board.length?1:3)));h.cur=0;h.mr=TABLES[h.t][2];h.ag=-1;h.rs=0;for(const p of h.p){p.bet=0;if(!p.out&&p.st)p.say=''}h.log.push(h.board.length===3?'Three cards on the table.':h.board.length===4?'The fourth card.':'The last card.');h.q=orderFrom(h,h.btn);if(h.q.length<2)h.q=[]}};
// What you have to roll. Every 3 levels help by 1. hurt = what makes it harder
const sayRoll = (deb,hurt) => cl(6-Math.floor(deb/3)+hurt,2,6);

/* blackjack */
const bjSum = cs => {let t=0,a=0;for(const c of cs){const r=c>>2;if(r===12){a++;t+=11}else t+=Math.min(10,r+2)}while(t>21&&a){t-=10;a--}return t};
const bjIs = cs => cs.length===2&&bjSum(cs)===21;
// Above zero means a lot of tens and aces are still coming, which is good for you
const bjCount = shoe => sum(shoe,c=>(c>>2)>7?1:(c>>2)<5?-1:0);
// What you get back, with your bet in it
const bjPay = (h,dealer,split) => {const t=bjSum(h.c),d=bjSum(dealer);if(t>21)return 0;if(bjIs(h.c)&&!split)return bjIs(dealer)?h.b:h.b*2.5;if(bjIs(dealer))return 0;return d>21||t>d?h.b*2:t===d?h.b:0};

/* chips */
const cas = () => {const c=S.cas??={ch:0,src:{c:0,h:0,hd:0}};if(c.tb?.d!==S.day&&!(c.h&&!c.h.over)){const who=pick(REGS.length,REGS.length);c.tb={d:S.day,l:TABLES.map((t,i)=>who.slice(3*i,3*i+3).map(r=>({r,n:REGS[r].n,st:t[3]})))};c.h=null;c.rep=0}if(c.bw?.d!==S.day)c.bw={d:S.day,n:0};return c};
const playing = c => c.b?'bj':c.h&&!c.h.over?'holdem':'';
const chipsIn = n => {const c=cas(),d0=S.dirty,h0=S.hot,hd=S.hotDays,o0=S.cashOut;spendCash(n);c.src.c+=o0-S.cashOut;if(h0>S.hot){c.src.h+=h0-S.hot;c.src.hd=Math.max(c.src.hd,S.day+hd)}c.ch+=n;return d0-S.dirty};
// Your own money comes back as your own, and stolen money is still stolen. The bank can ask about everything else
const chipsOut = () => {const c=cas(),n=c.ch,own=Math.min(n,c.src.c),hot=Math.min(n-own,c.src.h),wait=c.src.hd-S.day;S.cashOut+=own;if(hot&&wait>0){S.hot+=hot;S.hotDays=Math.max(S.hotDays,wait)}else S.dirty+=hot;S.dirty+=n-own-hot;c.ch=0;c.src={c:0,h:0,hd:0};tidyCash();return n};
const SUITS4 = ['<path d="M12 3C9 7 4 9.500 4 14a4 4 0 0 0 7 2.500L9.500 21h5L13 16.500A4 4 0 0 0 20 14c0-4.500-5-7-8-11z"/>','<path d="M12 20.500C5 15 3 12 3 8.500A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.500C21 12 19 15 12 20.500z"/>','<path d="M12 2.500 19.500 12 12 21.500 4.500 12z"/>','<path d="M12 3a4 4 0 0 0-3.700 5.600A4.100 4.100 0 1 0 11 15.500L9.500 21h5L13 15.500a4.100 4.100 0 1 0 2.700-6.900A4 4 0 0 0 12 3z"/>'], SUITW = ['spades','hearts','diamonds','clubs'];
const pcard = (c,k='') => c==null?`<span class="pc no ${k}"></span>`:c<0?`<span class="pc bk ${k}" role="img" aria-label="A card face down"></span>`:`<span class="pc ${(c&3)===1||(c&3)===2?'rd':''} ${k}" role="img" aria-label="${RANKS[c>>2]} of ${SUITW[c&3]}"><b>${RANKS[c>>2]}</b><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SUITS4[c&3]}</svg></span>`;
const chipBar = n => `<div class="chipb"><span>Your chips</span><b>${usd(n)}</b></div>`;

SH.casino = () => {if(S.apoc)return `<h2>The tables are empty</h2><p>Nobody wants money right now. Your chips will still be good when this is over.</p>${btn('OK','close','yl')}`;const c=cas(),p=playing(c);
 return `<h2>The back room</h2><p>No windows, no clock, and everybody stops talking when you walk in.</p>${chipBar(c.ch)}${p?btn(p==='bj'?'Finish your blackjack hand':'Finish your Hold’em hand','sheet|'+p,'yl'):`<div class="two">${btn('Buy chips','sheet|chips','yl')}${btn('Cash out','chipout','g',!c.ch)}</div><div style="margin-top:16px">${box(row('Blackjack',c.ban>S.day?`They don’t want you at this table for ${pl(c.ban-S.day,'more day')}`:c.bw.n>=BJDAY?'You won enough here today':`Bets from $100 to ${usd(BJMAX)}`,'',c.ban>S.day||c.bw.n>=BJDAY?'':'sheet|bj'))}</div>
 <h3 class="sh3">Texas Hold’em</h3>${box(TABLES.map((t,i)=>{const l=c.tb.l[i].filter(x=>x.st>=t[2]);return row(t[0],l.length?l.map(x=>x.n).join(', '):'You cleaned everybody out. New people tomorrow',`${usd(t[1])} / ${usd(t[2])}`,l.length?'txsit|'+i:'')}).join(''))}`}${btn('How it works','sheet|cashelp','w')}`};
A.casino = () => {if(!S.hideout)return A.castle();sheet('casino')};
SH.cashelp = () => `<h2>How it works</h2><p>Buy chips with cash. You can’t pay by card here. Chips you don’t cash out stay in the back room for you.</p>
 <h3 class="sh3">Blackjack</h3><p>Get closer to 21 than the dealer without going over. Face cards are 10, and an ace is 1 or 11. The dealer stops at 17. An ace and a 10 right away pays one and a half times your bet.</p><p style="margin-top:8px"><b>Intelligence 5</b> lets you count cards, so you know when the next cards are good for you. Bet a lot more all of a sudden and they may notice.</p>
 <h3 class="sh3">Texas Hold’em</h3><p>Everybody gets 2 cards. Up to 5 more go on the table, and they belong to everybody. The best 5 cards win, or the last one who hasn’t folded. The two prices at each table are what two people have to put in before the cards come out.</p>
 <p style="margin-top:8px"><b>Debate</b> is for bluffing. Once a hand, act strong or act weak when you bet, and roll to see if they believe you. Even without that, people respect your bets more when your Debate is high.</p><p style="margin-top:8px"><b>Social</b> is for reading people. Once a hand, tap somebody and roll to find out if their cards are any good.</p>
 <h3 class="sh3">What beats what</h3><ol class="hands">${HANDN.slice().reverse().map(n=>`<li>${n}</li>`).join('')}</ol>${btn('Back','sheet|casino','yl')}`;
LIVE.cch = () => {const n=Math.floor((+D.cch||0)/100)*100;return n?pieces(n):'Chips come in hundreds.'};
SH.chips = () => {D.cch??=500;return `<h2>Buy chips</h2><p>By my count you have <b>${usd(cash())}</b> in cash.</p><label for="cch">How much?</label>${num('cch',100,'cch','Chips to buy')}${live('cch')}${btn('Buy them','chipbuy','yl')}${btn('Count my pile','cashfix|chips','w')}${sm('If you win, the bank may ask where the money came from.')}`};
A.chips = () => sheet('chips');
A.chipbuy = () => {const n=Math.floor((+D.cch||0)/100)*100;if(playing(cas())||S.apoc)return sheet('casino');if(n<100)return sheet('say','That’s too little','Chips come in hundreds.','Try again','chips');if(n>cash())return sheet('say','You don’t have that much cash',`By my count you have ${usd(cash())} in your hand. You can take out more at the bank.`,'Try again','chips');chipsIn(n);sheet('chipsin',n)};
SH.chipsin = n => `<h2>Put ${usd(n)} in the bank tray</h2>${pieces(n)}<p>They push a pile of chips across the counter. I’ll count those for you.</p>${btn('Play','sheet|casino','yl')}`;
A.chipout = () => {const c=cas();if(playing(c)||!c.ch||S.apoc)return sheet('casino');sheet('cashout',chipsOut())};

/* the blackjack table */
const bjDraw = c => {if(!c.shoe?.length)c.shoe=cardMix(2);return c.shoe.pop()};
const bjEnd = c => {const b=c.b;if(b.h.some(h=>bjSum(h.c)<22)&&!(b.h.length===1&&bjIs(b.h[0].c)))while(bjSum(b.d)<17)b.d.push(bjDraw(c));let back=0,bet=0;for(const h of b.h){h.p=bjPay(h,b.d,b.h.length>1);back+=h.p;bet+=h.b}c.ch+=back;c.bw.n+=back-bet;c.br={d:b.d,h:b.h,net:back-bet};c.b=null;
 if(b.sus){c.ban=S.day+3;c.br.sus=1}};
const bjNext = c => {const b=c.b;while(b.i<b.h.length&&(b.h[b.i].done||bjSum(b.h[b.i].c)>=21))b.i++;if(b.i>=b.h.length)bjEnd(c)};
LIVE.cbt = () => '';
SH.bj = () => {const c=cas(),b=c.b,r=b||c.br;if(!b&&c.ban>S.day&&!c.br?.sus)return SH.casino();const can=S.skills.Intelligence>=5,n=c.shoe?bjCount(b?[...c.shoe,b.d[1]]:c.shoe):0,hint=can&&!(c.ban>S.day)?`<p class="cnt">${n>4?'You’ve been counting. The next cards look <b>good</b> for you.':n<-4?'You’ve been counting. The next cards look <b>bad</b> for you.':'You’re counting cards. Nothing special yet.'}</p>`:'';
 const felt=r?`<div class="felt"><p>Dealer${b?'':', '+bjSum(r.d)}</p><div class="hnd">${r.d.map((x,i)=>pcard(b&&i?-1:x)).join('')}</div>${r.h.map((h,i)=>`<p>${r.h.length>1?(i?'Your second hand':'Your first hand'):'You'}, ${bjSum(h.c)}. ${usd(h.b)}${b?r.h.length>1&&b.i===i?' <b>Your turn</b>':'':`. <b>${bjSum(h.c)>21?'Too many':h.p>h.b?(h.p>h.b*2?'Blackjack! ':'')+'You win':h.p?'You get your bet back':'You lose'}</b>`}</p><div class="hnd ${b&&b.i!==i?'dim':''}">${h.c.map(x=>pcard(x)).join('')}</div>`).join('')}</div>`:'';
 let foot;
 if(b){const h=b.h[b.i],two=h.c.length===2;foot=`<div class="two">${btn('Take a card','bjhit','yl')}${btn('Stop here','bjstand','b')}</div>${two?`<div class="two">${btn('Double, one card','bjdbl','w',c.ch<h.b)}${b.h.length===1&&Math.min(10,(h.c[0]>>2)+2)===Math.min(10,(h.c[1]>>2)+2)&&(h.c[0]>>2===12)===(h.c[1]>>2===12)?btn('Split them','bjsplit','w',c.ch<h.b):''}</div>`:''}`}
 else{const shut=c.ban>S.day||c.bw.n>=BJDAY;D.cbt??=100;foot=`${c.br?`<p class="rslt"><b>${c.br.net>0?`You won ${usd(c.br.net)}.`:c.br.net?`You lost ${usd(-c.br.net)}.`:'You broke even.'}</b></p>`:''}${c.br?.sus?`<p class="warn in"><b>“You’re counting.”</b> Somebody big walks you away from the table. Come back in ${pl(c.ban-S.day,'day')}. You keep your chips.</p>`:shut?'<p class="warn in"><b>“That’s enough for today.”</b> The dealer closes the table. You can play again tomorrow.</p>':''}${shut?'':c.ch<100?btn('Buy chips','sheet|chips','yl'):`<label for="cbt">Your bet</label>${num('cbt',100,'cbt','Your bet')}${live('cbt')}${btn('Deal','bjgo','yl')}`}${btn('Back to the room','casino','w')}`}
 return `<h2>Blackjack</h2>${r?'':'<p>Put your minifigure at the table and place a bet.</p>'}${chipBar(c.ch)}${felt}${hint}${foot}`};
A.bjgo = () => {const c=cas(),n=Math.floor((+D.cbt||0)/100)*100;if(playing(c)||c.ban>S.day||c.bw.n>=BJDAY||S.apoc)return;if(n<100||n>BJMAX||n>c.ch)return sheet('say',n<100?'That’s too little':n>c.ch?'You don’t have that many chips':'That’s too much for this table',`Bets go from $100 to ${usd(BJMAX)}, in hundreds. You have ${usd(c.ch)} in chips.`,'Try again','bj');
 D.cbt=n;if(!(c.shoe?.length>=30))c.shoe=cardMix(2);const sus=S.skills.Intelligence>=5&&bjCount(c.shoe)>4&&n>=4*(c.lb||n)&&Math.random()<1/6;c.lb=n;c.ch-=n;const x=[1,2,3,4].map(()=>bjDraw(c));c.b={d:[x[1],x[3]],h:[{c:[x[0],x[2]],b:n}],i:0,...(sus?{sus:1}:{})};if(bjIs(c.b.d)||bjIs(c.b.h[0].c))bjEnd(c)};
A.bjhit = () => {const c=cas(),b=c.b;if(!b)return;b.h[b.i].c.push(bjDraw(c));bjNext(c)};
A.bjstand = () => {const c=cas();if(!c.b)return;c.b.h[c.b.i].done=1;bjNext(c)};
A.bjdbl = () => {const c=cas(),h=c.b?.h[c.b.i];if(!h||h.c.length!==2||c.ch<h.b)return;c.ch-=h.b;h.b*=2;h.c.push(bjDraw(c));h.done=1;bjNext(c)};
A.bjsplit = () => {const c=cas(),b=c.b,h=b?.h[0];if(!h||b.h.length>1||h.c.length!==2||c.ch<h.b)return;c.ch-=h.b;b.h=[{c:[h.c[0],bjDraw(c)],b:h.b},{c:[h.c[1],bjDraw(c)],b:h.b}];bjNext(c)};

/* the Hold'em tables */
const SAYS = {strong:['“I wouldn’t call that if I were you.”','“You can still walk away. I would.”','“Go ahead. I need a new car.”','“I almost feel bad about this one.”'],weak:['“I don’t even know why I’m still in this.”','“Is a pair good? I always forget.”','“Fine. It’s only money.”','“I should have gone home an hour ago.”']};
const sayHurt = c => {const h=c.h,l=[];if(h.p.some((p,i)=>i&&!p.out&&REGS[p.r].eye))l.push('somebody here is hard to fool');if(c.rep)l.push('they caught you bluffing today');if(c.hn-c.sn<3)l.push('you just did this');if(M().c>0)l.push('people are careful in '+low1(M().n)+' mode');return l};
const sayN = c => sayRoll(S.skills.Debate,sayHurt(c).length), readN = p => sayRoll(S.skills.Social,REGS[p.r].eye);
// Chips on the table are out of your hand until the pot is paid
const txSync = c => {const h=c.h;c.ch=h.p[0].st;if(!h.over)return;for(const p of h.p.slice(1)){const x=c.tb.l[h.t].find(x=>x.r===p.r);if(x)x.st=p.st}
 const you=h.p[0];if(h.show&&!you.out&&!you.won&&h.say?.k==='strong'&&handCat(handScore([...you.c,...h.board]))<2){c.rep=1;h.caught=1}};
const txRun = c => {playHand(c.h,S.skills.Debate);txSync(c)};
A.txsit = t => {const c=cas();if(playing(c))return sheet(playing(c));if(!TABLES[+t]||S.apoc)return;if(c.h?.t!==+t)c.h=null;c.t=+t;c.h?sheet('holdem'):A.txdeal()};
A.txdeal = () => {const c=cas(),t=c.t,bb=TABLES[t]?.[2];if(!bb||playing(c)||S.apoc)return sheet('casino');const l=c.tb.l[t].filter(x=>x.st>=bb);if(!l.length)return sheet('casino');if(c.ch<bb)return sheet('say','You need more chips',`${TABLES[t][0]} takes at least ${usd(bb)}. You have ${usd(c.ch)}.`,'Buy chips','chips');
 c.hn=(c.hn||0)+1;c.h=newHand(t,[{n:'You',st:c.ch},...l.map(x=>({n:x.n,r:x.r,st:x.st}))],c.hn);D.txs='';txRun(c);sheet('holdem')};
const txGo = (c,k,to) => {const h=c.h;h.log=[];h.q.shift();actHand(h,0,k,to);txRun(c)};
A.txsay = k => {D.txs=D.txs===k?'':k};
A.txact = (k,to) => {const c=cas(),h=c.h;if(!h||h.over||h.q[0]!==0||h.w)return;const s=k!=='fold'&&!h.say&&D.txs;if(s==='strong'&&k!=='raise')return;if(!s)return txGo(c,k,+to||0);h.w={k,to:+to||0,s,l:any(SAYS[s])}};
A.txroll = v => {const c=cas(),h=c.h,w=h?.w;if(!w)return;v=val(v);const ok=v>=sayN(c);h.w=null;D.txs='';h.say={k:w.s,ok,v,st:h.board.length};c.sn=c.hn;txGo(c,w.k,w.to)};
A.txread = i => {const c=cas(),h=c.h;if(!h||h.over||h.w||h.rd||!h.p[+i]||h.p[+i].out||!+i)return;sheet('txread',i)};
SH.txread = i => {const h=cas().h,p=h?.p[+i];if(!p||h.over)return SH.holdem();const n=readN(p);return `<div class="aph">${face({sd:seedOf(p.n)},'lg')}<div><h2>${p.n}</h2><p class="sm">${REGS[p.r].w}</p></div></div><p>Look them in the eye. You can do this once a hand.</p><p style="margin-top:8px"><b>${rollUp(n)} to see through them.</b></p>${sm(`Your Social ${S.skills.Social} helps${REGS[p.r].eye?', but this one hides it well':''}.`)}${dice('txreadgo|'+i)}${btn('Never mind','sheet|holdem','w')}`};
A.txreadgo = (i,v) => {const c=cas(),h=c.h,p=h?.p[+i];sheet('holdem');if(!p||h.over||h.rd||p.out)return;v=val(v);const n=inHand(h).length-1,e=winOdds(p.c,h.board,n,300)*(n+1);h.rd={i:+i,t:`You rolled a ${v}. `+(v<readN(p)?`${p.n} gives nothing away.`:e>1.45?`${p.n} is trying not to smile. <b>Those are good cards.</b>`:e>.85?`${p.n} keeps looking at their cards. <b>They have something, but not much.</b>`:`${p.n} can’t sit still. <b>They have nothing.</b>`)}};
SH.holdem = () => {const c=cas(),h=c.h;if(!h||S.apoc)return SH.casino();const you=h.p[0],my=!h.over&&h.q[0]===0,t=TABLES[h.t],pot=potOf(h),cn=my?callN(h,0):0,net=you.st-you.s0;
 const seat=(p,i)=>{const on=my&&!h.w&&!p.out&&!h.rd;return `<${on?`button data-a="txread|${i}"`:'div'} class="seat ${p.out?'out':''} ${h.over&&p.won?'win':''}">${face({sd:seedOf(p.n)})}<b>${p.n}</b><small>${usd(p.st)}</small>${h.over&&h.show&&!p.out?`<span class="hnd">${p.c.map(x=>pcard(x,'s')).join('')}</span><small>${handName([...p.c,...h.board])}</small>`:`<i>${p.say||'&nbsp;'}</i>`}</${on?'button':'div'}>`};
 let foot='';
 if(h.over){const w=h.p.filter(p=>p.won),more=c.tb.l[h.t].some(x=>x.st>=t[2]);foot=`<p class="rslt"><b>${net>0?`You won ${usd(net)}.`:net?`You lost ${usd(-net)}.`:'You broke even.'}</b> ${!h.show?(w[0]===you?'Everybody else folded.':`${w[0]?.n} took it.`):w.length>1?w.map(p=>p.n).join(' and ')+' won.':w[0]!==you?`${w[0].n} had ${low1(handName([...w[0].c,...h.board]))}.`:''}</p>${h.caught?sm('Everybody saw what you really had. Bluffing is harder for the rest of the day.'):''}${more?btn('Deal the next hand','txdeal','yl'):'<p class="warn in">You cleaned everybody out. New people come tomorrow.</p>'}${btn('Leave the table','casino','w')}`}
 else if(h.w){const l=sayHurt(c);foot=`<div class="chat">${h.w.l}</div><p><b>${rollUp(sayN(c))} and they believe you.</b> ${h.w.s==='strong'?'If they don’t, they’re more likely to call.':'If they don’t, they’ll be careful around you.'}</p>${sm(`Your Debate ${S.skills.Debate} helps.${l.length?' Harder because '+l.join(', and ')+'.':''}`)}${dice('txroll')}`}
 else if(my){const lo=minBet(h,0),hi=topBet(h,0),can=hi>h.cur,p2=pot+cn,at=x=>cl(Math.round((h.cur+p2*x)/50)*50,lo,hi),rs=can?[...new Map([[lo,h.cur?'Raise to':'Bet'],[at(.5),'Half the pot'],[at(1),'The whole pot'],[hi,hi===you.bet+you.st?'All in':'Their whole pile']].reverse()).entries()].sort((a,b)=>a[0]-b[0]):[],s=h.say?'':D.txs;
  foot=`${h.say?'':`<p class="lab">Bluff, once a hand</p><div class="chips sayc"><button data-a="txsay|strong" class="${s==='strong'?'on':''}" aria-pressed="${s==='strong'}">Act strong</button><button data-a="txsay|weak" class="${s==='weak'?'on':''}" aria-pressed="${s==='weak'}">Act weak</button></div>${s?sm(s==='strong'?'Now bet. If they believe you, they’ll want to fold.':'Now check, call or bet. If they believe you, they’ll put more money in.'):''}`}<div class="two">${btn('Fold','txact|fold','r')}${btn(cn?(cn===you.st?'All in, ':'Call ')+usd(cn):'Check','txact|call','b',s==='strong')}</div>${rs.length?`<div class="bets">${rs.map(([n,l])=>`<button data-a="txact|raise|${n}"><small>${l}</small><b>${usd(n)}</b></button>`).join('')}</div>`:''}${h.rd?'':sm('Tap somebody to read their face.')}`}
 const said=h.say?`<p>${h.say.v?`You rolled a ${h.say.v}. `:''}${h.say.ok?'They believed you.':'They didn’t believe you.'}</p>`:'';
 return `<h2>Texas Hold’em</h2><div class="seats">${h.p.slice(1).map((p,i)=>seat(p,i+1)).join('')}</div><div class="felt"><p>In the pot, <b>${usd(pot)}</b></p><div class="hnd">${[0,1,2,3,4].map(i=>pcard(h.board[i])).join('')}</div></div>
 <div class="mine"><div class="hnd">${you.c.map(x=>pcard(x)).join('')}</div><div><b>${you.out?'You folded':handName([...you.c,...h.board])}</b><small>${usd(you.st)} in chips${you.bet&&!h.over?`, ${usd(you.bet)} bet`:''}</small></div></div>${h.log.length?`<p class="tlog">${(you.out?h.log.slice(-4):h.log).join(' ')}</p>`:''}${said}${h.rd?`<p>${h.rd.t}</p>`:''}${foot}`};
