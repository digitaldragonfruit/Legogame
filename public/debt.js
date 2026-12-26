'use strict';
/* Owing money, falling behind on it, and getting out of a company: loans, the bank taking things back, closing down, bankruptcy and buyers who come to you. */

/* what you make a day: your job, plus your part of what your companies make */
const earnD = () => Math.max(0,(S.job?S.pay:0)+sum(S.cos.filter(c=>c.live),c=>avgProfit(c)*c.own/100)), hardL = () => rule('loans')==='hard', pledged = c => S.loans.some(l=>l.co===c.id&&l.left>0);
const canPledge = c => !isStk(c)&&!c.out&&c.own>50&&!pledged(c)&&coVal(c)>0;
const LOANS = {Personal:[4,3.5,35],Car:[1.5,1,18],House:[1,.9,20],Business:[2.6,2.25,15]}; // interest a day if you pay daily, if you pay at the end, and the down payment
const loanMax = c => {const b=Math.max(1000,earnD()*(hardL()?10:20));return Math.floor((c?Math.max(b,Math.min(b*2,coVal(c)*c.own/100)):b)-sum(S.loans,l=>l.left))};
const loanView = () => {const k=LOANS[D.lt]?D.lt:'Personal',cs=S.cos.filter(canPledge),c=k==='Business'?cs.find(c=>c.id==D.lc):null,max=Math.floor(loanMax(c)/100)*100,a=cl(+D.la||2000,500,Math.max(500,max)),n=+D.ld||10,dy=D.lp!=='end',r=LOANS[k][dy?0:1]*M().loan*(hardL()?2:1)*(S.bad?3:1),dn=Math.round(a*LOANS[k][2]/100),owe=Math.round((a-dn)*(1+r*n/100)),wait=(S.badD||0)-S.day;
 const no=S.record?'The bank won’t lend to anybody with a criminal record.':wait>0?`You didn’t pay the last one. The bank won’t talk about a new loan for ${pl(wait,'more day')}.`:!S.job&&earnD()<1?'The bank only lends to people with a job or a company that makes money.':max<500&&!cs.length?'You already owe as much as you can handle. Pay some of it back first.':'';
 return (S.loans.length?sec('You owe',list(S.loans.map((l,i)=>row(l.t+' loan',l.wait>0?'Arrives in '+pl(l.wait,'day'):l.late?`<span class="dn">You’re behind by ${usd(l.due)}</span>`:pl(Math.max(0,l.days),'day')+' left'+(l.co?'. '+esc(S.cos.find(c=>c.id===l.co)?.n||'')+' is promised':''),usd(l.left),l.wait>0?'':'sheet|loan|'+i)).join(''))):'')+
 sec('Ask for a loan',no?card(`<p>${no}</p>`+(!S.job&&earnD()<1&&!S.record?btn('Find a job','open|jobs','b'):'')):card(`<label for="lt" style="margin-top:0">Kind</label><select id="lt" data-d="lt" data-re="1">${Object.keys(LOANS).map(x=>`<option ${x===k?'selected':''}>${x}</option>`).join('')}</select>${k==='Business'?cs.length?`<label>Promise the bank a company</label>${opt(!c,'setd|lc|0','Nothing','You can borrow the normal amount')}${cs.map(x=>opt(c===x,'setd|lc|'+x.id,esc(x.n),'Borrow up to twice as much. If you don’t pay, the bank keeps the company')).join('')}`:sm('Own a company that’s worth something, and you can promise it to the bank to borrow up to twice as much.'):''}${max<500?`<p class="warn in">You already owe as much as you can handle.</p>`:`<label for="la">Borrow ${usd(a)}</label><input id="la" type="range" min="500" max="${max}" step="100" value="${a}" data-d="la" data-re="1"><p class="sm">Up to ${usd(max)}, because you make about ${usd(earnD())} a day${S.loans.length?' and you already owe some':''}.</p><label for="ld">For ${n} days</label><input id="ld" type="range" min="2" max="40" value="${n}" data-d="ld" data-re="1">${opt(dy,'setd|lp|day','Pay a bit every day')}${opt(!dy,'setd|lp|end','Pay it all at the end')}<div style="margin-top:14px">${kv('Down payment now',usd(dn))}${kv(dy?'Every day':'On the last day',usd(dy?owe/n:owe))}${kv('Interest',(r*n).toFixed(1)+'%')}</div>${S.bad?sm('Interest is three times higher, because you didn’t pay the last one.'):''}${btn('Sign for it','loan|'+[k,a,n,dy?1:0,owe,dn,c?c.id:0].join('|'),'b',S.frozen)}`}`))};
A.loan = (k,a,n,dy,owe,dn,co) => {const c=S.cos.find(c=>c.id===+co);if(S.record)return sheet('say','Denied','The background check found a record.');if(+a>loanMax(c&&canPledge(c)?c:null)||(S.badD||0)>S.day)return sheet('say','Denied','That’s more than the bank will lend you right now.');if(S.bank<+dn)return sheet('say','You can’t cover the down payment','You need '+usd(+dn)+' in the bank first.');
 tx(k+' loan down payment',-dn);S.bad=0;S.loans.push({t:k,amt:+a,left:+owe,days:+n,daily:+dy?Math.ceil(owe/n):0,wait:2,co:c?c.id:0,due:0,late:0});sheet('say','Approved','The money arrives in 2 days.'+(c?`\n\nIf you stop paying, the bank keeps ${esc(c.n)}.`:hardL()?'\n\nMiss a payment and the bank comes for your things.':'\n\nIf you miss a payment, you get 3 days to catch up, but only once.'))};
SH.loan = i => {const l=S.loans[+i];if(!l)return '';return `<h2>${l.t} loan</h2>${kv('You still owe',usd(l.left))}${l.late?kv('You’re behind by',usd(l.due)):l.daily?kv('Every day',usd(Math.min(l.daily,l.left))):kv('Due in',pl(Math.max(0,l.days),'day'))}${l.co?kv('Promised to the bank',esc(S.cos.find(c=>c.id===l.co)?.n||'')):''}${l.late?btn('Catch up, '+usd(l.due),'loanpay|'+i+'|due','b',S.bank<l.due):''}${btn('Pay all of it, '+usd(l.left),'loanpay|'+i+'|all',l.late?'w':'b',S.bank<l.left)}`};
A.loanpay = (i,w) => {const l=S.loans[+i];if(!l)return A.close();const n=w==='due'?l.due:l.left;if(!n||S.bank<n)return;tx(l.t+' loan payment',-n);l.left-=n;l.due=0;if(l.late){l.late=0;l.used=1}S.loans=S.loans.filter(l=>l.left>1);sheet('say',l.left>1?'You’re caught up':'It’s paid off',l.left>1?'The bank won’t be this patient a second time.':'You don’t owe anything on that loan anymore.')};

/* the bank helps itself: cash first, then vehicles, then buildings, until there's enough */
function sellOff(goal,o){const c=Math.min(cash(),Math.max(0,up50(goal-S.bank)));if(c>0){spendCash(c);tx('Cash the bank took',c);o.push([`The bank took ${usd(c)} of your cash. Put it back in the tray.`])}
 for(const v of S.veh.filter(v=>!v.hired).sort((a,b)=>VEH[a.i][1]-VEH[b.i][1])){if(S.bank>=goal)return;const g=carG(v);S.veh=S.veh.filter(x=>x!==v);if(S.drive===v.id)S.drive=0;tx('The bank sold your '+low1(VEH[v.i][0]),g);o.push(['The bank sold your '+low1(VEH[v.i][0]),g])}
 for(const p of [...S.props].sort((a,b)=>MKT[a.i][1]-MKT[b.i][1])){if(S.bank>=goal)return;const g=MKT[p.i][1]*.7;S.props=S.props.filter(x=>x!==p);tx('The bank sold '+MKT[p.i][0],g);o.push(['The bank sold '+MKT[p.i][0],g])}}
function loanFail(l,o){const c=l.co&&S.cos.find(c=>c.id===l.co);S.bad=1;S.badD=S.day+10;
 if(c){l.left=0;gone(c);headline('The bank takes over '+c.n,'The owner stopped paying a loan.');mail('New Bricktrons Bank','bank',c.n+' is ours now',`You promised it to us if you couldn’t pay, and you couldn’t. The loan is closed.`);return}
 sellOff(l.left,o);const n=Math.min(l.left,Math.max(0,S.bank));if(n){tx(l.t+' loan, taken by the bank',-n);o.push([l.t+' loan, taken by the bank',-n])}l.left=0;
 mail('New Bricktrons Bank','bank','We took what you owed','You didn’t pay, so we took it. That loan is closed.\n\nWe won’t lend you anything for 10 days, and the next loan will cost three times the interest.')}
function loanMorning(o){for(const l of [...S.loans]){if(l.wait>0){if(--l.wait===0){tx(l.t+' loan',l.amt);o.push([l.t+' loan arrived',l.amt])}continue}
  l.due=Math.min(l.left,(l.due||0)+(l.daily||(l.days<=1?l.left:0)));l.days--;if(l.due<=0)continue;
  if(S.bank>=l.due){const n=l.due;tx(l.t+' loan payment',-n);o.push([l.t+' loan payment',-n]);l.left-=n;l.due=0;if(l.late){l.late=0;l.used=1}continue}
  l.late=(l.late||0)+1;const g=hardL()||l.used?0:3;if(l.late>g){loanFail(l,o);continue}
  o.push([`You missed a loan payment. You have ${pl(g-l.late+1,'day')} to catch up.`]);if(l.late===1)mail('New Bricktrons Bank','bank','You missed a payment',`You owe us ${usd(l.due)} today. You have 3 days to catch up, and we only do this once.\n\nAfter that, ${l.co?'we keep '+(S.cos.find(c=>c.id===l.co)?.n||'your company'):'we take your money and sell your things'}.`,[['See your loans','open|bank|loans']])}
 S.loans=S.loans.filter(l=>l.left>1);
 // below zero in the bank
 if(S.bank>=0){S.negd=0;return}S.negd=(S.negd||0)+1;if(S.negd>4)return;const f=Math.max(25,Math.round(-S.bank*.05));tx('Below zero fee',-f);o.push(['Below zero fee',-f]);
 if(S.negd===1)mail('New Bricktrons Bank','bank','You’re below zero',`You owe us ${usd(-S.bank)}, and it costs you 5% a day. Get back above zero in 3 days, or we sell your things.`,[['Open the bank','open|bank']]);
 if(S.negd===4){sellOff(0,o);S.bad=1;mail('New Bricktrons Bank','bank','Time’s up',S.bank>=0?'We sold enough of your things to cover it. You’re back above zero.':'You have nothing left to sell. We’ll take what you earn until you’re back above zero.')}}

/* a company stops being yours */
function gone(c){ivGone(c);sendDue(c);S.cos=S.cos.filter(x=>x!==c);S.veh.concat(S.pets).forEach(x=>{if(x.rent===c.id)x.rent=0});S.arms.push(...(c.arms||[]).filter(n=>!S.arms.includes(n)));c.arms=[];for(const l of S.loans)if(l.co===c.id)l.co=0;
 const m=S.cos.filter(x=>c.grp&&x.grp===c.grp);if(m.length===1)m[0].grp=0;S.cos.forEach(x=>x.progs?.forEach(p=>{if(p.for===c.id)p.for=0}));if(S.suit===c.id){S.suit=0;S.suitm=0}if(U.co===c.id)U.co=null}
// Whoever put money in gets it back before you do
const myCut = (c,v) => Math.max(0,Math.min(v*c.own/100,c.own<100?v-(c.raised||0):v));
function cashIn(c,g,why){const l=S.loans.filter(l=>l.co===c.id&&l.left>0);gone(c);tx(why,g);for(const x of l){const n=Math.min(x.left,Math.max(0,S.bank));tx(x.t+' loan paid off',-n);x.left-=n;x.due=Math.min(x.due||0,x.left)}S.loans=S.loans.filter(l=>l.left>1);return l.length?'\n\nThe loan you promised it for is paid off first.':''}

/* closing on purpose */
const closeVal = c => {const m=c.t==='Service'?4000:15000;let v=c.funds+.5*(c.whc||0)-sum(c.cons||[],x=>x.left*x.price*x.up/100);if(c.up)for(let i=0;i<c.up;i++)v+=.3*m*1.7**i;return Math.max(0,Math.round(v))};
const inDebt = c => c.funds<0||!!c.iv?.owe||S.loans.some(l=>l.t==='Business'&&l.left>0);
const closeBox = c => c.t==='Corp'?'':sec('Shut it down',card(`<p>If it isn’t working, you can close it and keep what’s left.</p>${btn('Close the company','sheet|shut','w',c.out||c.own<=50)}${c.out||c.own<=50?sm('You need to own more than half to close it.'):''}${inDebt(c)?btn('Declare bankruptcy','sheet|broke','r'):''}`));
SH.shut = () => {const c=S.co,v=closeVal(c);if(!c)return '';return `<h2>Close ${esc(c.n)}?</h2>${c.iv?.owe?`<p>You owe your investors ${usd(c.iv.owe)}. Pay them back first.</p>${btn('OK','close','yl')}`:c.funds<0?`<p>It owes ${usd(-c.funds)}. Put that much in first, or declare bankruptcy.</p>${btn('Put money in','sheet|fund','b')}`:`<p>Everybody goes home. The company’s money is yours${c.up||c.whc?', and its machines and materials sell for a lot less than you paid':''}.${c.t==='Rental'?' Everything you rented out comes back to you.':''}</p>${kv('What’s left',usd(v))}${c.own<100?kv('Your part',usd(myCut(c,v))):''}${btn('Close it for good','shutgo','r')}${btn('Keep it open','close','yl')}`}`};
A.shutgo = () => {const c=S.co;if(!c||c.t==='Corp'||c.out||c.own<=50||c.iv?.owe||c.funds<0)return;const g=myCut(c,closeVal(c)),x=cashIn(c,g,'Closed '+c.n);headline(c.n+' closes its doors','The owner decided it was time.');sheet('say','It’s closed',`${usd(g)} went into your bank.${x}`)};
SH.broke = () => {const c=S.co;return c?`<h2>Declare bankruptcy?</h2><p>Every business debt is gone: what ${esc(c.n)} owes, and every business loan.${c.iv?.owe?` Not your investors, though. They take the ${usd(c.iv.owe)} out of your bank, your companies and your things, and if that isn’t enough they go to court.`:''}</p><p style="margin-top:10px"><b>${esc(c.n)} closes, and you can never start another company in this life.</b> You keep the ones you already have, and you can still buy one.</p>${btn('Declare bankruptcy','brokego','r')}${btn('Not yet','close','yl')}`:''};
A.brokego = () => {const c=S.co;if(!c||c.t==='Corp'||!inDebt(c))return;S.loans=S.loans.filter(l=>l.t!=='Business');S.bk=1;S.bad=1;S.badD=S.day+10;gone(c);headline(c.n+' goes bankrupt','The bank isn’t getting its money back.');sheet('say','It’s over','The debt is gone, and so is the company. You can’t start a new one.')};

/* a hedge fund wants to buy a service company */
const HEDGE = ['Bluestone Capital','Four Studs Partners','Tall Tower Fund'];
const hedgeDay = c => {if(c.hf&&c.hf.end<S.day)c.hf=null;if(c.t!=='Service'||c.k==='hero'||c.hf||c.out||c.own<=50||c.hist.length<7||avgProfit(c)<=0||Math.random()>.03)return;c.hf={n:any(HEDGE),end:S.day+2,v:coVal(c)};mail(c.hf.n,'business','We’d like to buy '+c.n,`We’ve been watching ${c.n}. We’ll pay ${usd(c.hf.v)} for all of it. The offer is good for 3 days.`,[['See the offer','hedge|'+c.id]])};
A.hedge = id => {const c=S.cos.find(c=>c.id==id);if(!c?.hf||c.hf.end<S.day)return sheet('say','Too late','That offer is gone.');A.co(c.id);sheet('hedge')};
SH.hedge = () => {const c=S.co,h=c?.hf;return h?`<h2>${h.n} wants ${esc(c.n)}</h2><p>They’ll pay ${usd(h.v)}${c.own<100?`, and your part is ${usd(myCut(c,h.v))}`:''}.</p>${btn('Take it','hedgego|0','g')}<p style="margin-top:16px"><b>Or ask for 10% more.</b> Roll an even number and they pay it. Roll an odd number and they walk away.</p>${dice('hedgego')}`:''};
A.hedgego = v => {const c=S.co,h=c?.hf;if(!h||h.end<S.day)return A.close();v=val(v);c.hf=null;if(v%2)return sheet('say','They walked away',`You rolled a ${v}. “We don’t like to be pushed.”`);const g=myCut(c,h.v*(v?1.1:1)),x=cashIn(c,g,'Sold '+c.n);headline(h.n+' buys '+c.n,'It sold for '+short(h.v*(v?1.1:1))+'.');sheet('say','Sold',(v?`You rolled a ${v}. `:'')+usd(g)+' is in your bank.'+x)};

/* selling an app, or turning it off */
const appPrice = p => p.live?Math.round(5*Math.max(0,p.last||0)):0;
A.kill = id => sheet('kill',id);
SH.kill = id => {const p=S.co?.progs?.find(p=>p.id==id);if(!p)return '';const v=appPrice(p);return `<h2>Let go of ${esc(p.n)}?</h2><p>${v?`Somebody will pay ${usd(v)} for it. That’s five days of what it makes, and it goes into the company.`:'It doesn’t make any money yet, so nobody would buy it.'}</p>${v?btn('Sell it for '+usd(v),'killgo|'+id+'|1','g'):''}${btn(v?'Just turn it off':'Shut it down','killgo|'+id+'|0','r')}${btn('Keep it','close','yl')}`};
A.killgo = (id,s) => {const c=S.co,p=c?.progs?.find(p=>p.id==id);U.sheet=null;if(!p)return;const v=appPrice(p);c.progs=c.progs.filter(x=>x!==p);if(+s&&v){c.funds+=v;headline(p.n+' has a new owner','It sold for '+usd(v)+'.');sheet('say','Sold',`${usd(v)} is in ${esc(c.n)}.`)}};

/* renting out weapons. Only the ones you could buy in a store */
const RARM = n => /Class C|without killing/.test(WEAPONS[n]?.[2]||'')&&!WEAPONS[n][3];
const armRows = c => [...(c.arms||[]).map(n=>[n,1]),...S.arms.filter(RARM).map(n=>[n,0])].map(([n,on])=>row(n,'Rents for '+usd(WEAPONS[n][0]*.15)+' a day',on?'<span class="up">Renting</span>':'Keep','rentarm|'+n)).join('');
A.rentarm = n => {const c=S.co;if(c?.t!=='Rental'||!WEAPONS[n])return;c.arms??=[];if(c.arms.includes(n)){c.arms=c.arms.filter(x=>x!==n);if(!S.arms.includes(n))S.arms.push(n)}else if(S.arms.includes(n)&&RARM(n)){S.arms=S.arms.filter(x=>x!==n);dropArm();c.arms.push(n);c.live=1}};

/* leftovers go bad when the mode has a keep. Food is stored as [days of food, day you got it], and day 0 means it never goes bad */
const foodLots = () => {if(!M().keep)return S.lots=null;const l=S.lots??=perk('prep')?[[Math.min(10,S.food),0]]:[];let x=Math.max(0,S.food)-sum(l,a=>a[0]);if(x>0)l.push([x,S.day]);
 while(x<0&&l.length){const a=l.find(a=>a[1])||l[0],n=Math.min(a[0],-x);a[0]-=n;x+=n;if(!a[0])l.splice(l.indexOf(a),1)}return l};
const isOld = (a,day) => a[1]&&day>a[1]+M().keep;
// You eat the oldest food first, so tonight's meal comes out of what would go bad
const badTonight = () => S.apoc?0:Math.max(0,sum((foodLots()||[]).filter(a=>isOld(a,S.day+1)),a=>a[0])-1);
function spoilMorning(o){const l=foodLots();if(!l)return;const n=sum(l.filter(a=>isOld(a,S.day)),a=>a[0]);if(!n)return;S.lots=l.filter(a=>!isOld(a,S.day));S.food-=n;o.push([`${foodD(n)} of food went bad.`])}
const foodD = n => n===.5?'Half a day':pl(n,'day');

/* going hungry */
function hungerMorning(o,ate){if(ate||S.jail||NET.on&&S.day<NET.game.day){S.hung=0;return}S.hung=(S.hung||0)+1;
 if(S.hung===2&&!S.gene){S.sick=1;o.push(['Two days without food made you sick. Eat something and get pills at the hospital.'])}
 if(S.hung===3)o.push(['You haven’t eaten in 3 days. You won’t last another one.']);
 if(S.hung>=4){S.hung=0;if(/hard|nightmare/.test(S.mode))return die('You went four days without food.');S.hp=Math.min(S.hp,20);S.food=1;tx('Ambulance and hospital',-2000);o.push(['You passed out from hunger and woke up in the hospital',-2000])}}
