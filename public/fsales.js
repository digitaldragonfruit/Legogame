'use strict';
/* The Sales page of a factory. Ads and everything about who buys what, open from the first day. With a sales manager, also sales teams.
   What each product (in c.prods, or a suit version in c.marks) remembers:
   nc = 1 when you don't take contracts for it. on (or sell, for a suit) = whether anybody can buy it one at a time.
   eg = how much big buyers want it, 0 to 100. It never drops from waiting. lik = what the people who bought it say, 0 to 100, 50 is neither good nor bad.
   shw = how much you showed it without selling it, which gives rivals ideas. got = money it made since yesterday, for salespeople with a cut.
   c.sqs = [{id, f, ps, y}] are the sales teams. id 0 is the general team, which sells everything that no other team has. f = what they do, see FOCUS. ps = ids of what they sell. y = how yesterday went.
   A salesperson's sq says which team they're on, and nothing means the general team. Salespeople themselves are in lead.js */
const PUBR = 1.7, FREPS = 10, STARS = 3, STARP = 3, F1W = 2800; // most salespeople, most extra teams, most products on one of those, and what one worker makes in a day in dollars
const FOCUS = {pub:'Sell to the public',con:'Find contracts',demo:'Demonstrations'};
const isMk = x => !('F' in x), egOf = x => x?.eg||0, addEg = (x,n) => {if(x)x.eg=cl(egOf(x)+n,0,100)};
const toPub = x => isMk(x)?!!x.sell:!!x.on&&!x.big, toBig = x => !x.nc, hidden = x => !toPub(x)&&!toBig(x);
const itemsOf = c => [...c.prods,...(c.marks||[]).filter(m=>!m.taken)], itemOf = (c,id) => itemsOf(c).find(x=>x.id==id);
const got = (x,n) => {if(x&&n>0)x.got=(x.got||0)+n};
/* reputation of one product */
const egW = x => {const n=egOf(x);return n<5?'Big buyers haven’t seen it work':n<25?'A few big buyers have seen it':n<50?'Big buyers are talking about it':n<75?'Big buyers really want it':'Every big buyer wants it'};
const likW = p => {const n=p.lik??50;return n<35?'<span class="dn">People who bought it complain</span>':n<58?'People think it’s okay':n<75?'People like it':'<span class="up">People love it</span>'};
const nameM = p => 1+((p.lik??50)-50)/50*.2, wantM = p => 1+.15*egOf(p)/100;
const easyQ = q => cl((q-.75)/.35,0,1.4); // a bad product doesn't get wanted, however often you show it
// Your own demonstration in the city. v is the roll, or 1 when it went wrong. Returns what to say about it
const bigShow = (x,v,q) => {const o=egOf(x);if(v===1)addEg(x,-15);else{addEg(x,(4+3*v)*easyQ(q));if(hidden(x))x.shw=(x.shw||0)+1.5}return v===1?o>0?'Buyers want it less than before.':'':egOf(x)-o<3?q<.9?'It isn’t good enough for them yet.':'They already want it as much as they ever will.':egW(x)+'.'};
// A buyer who wants to talk about a contract. by = who found them
function findBuyer(c,p,top,by){const b=kd(c).buy[ri(0,top-1)],F=fairOf(p),days=ri(6,12),W=teamWork(c),n=Math.max(1,Math.round(W*days*F1W/p.F*rnd(.22,.55)));if(c.leads.some(l=>l.b===b))return null;
 const l={id:++S.nid,b,p:p.id,n,days,end:S.day+3,rb:[c.riv.length?any(c.riv).n:'A rival',round5(F*rnd(.92,1.1))]};if(by)l.by=by;c.leads.push(l);return l}
const topBuy = c => c.reach>=2?6:c.reach>=1?4:2;
/* what you already promised, in days of work for the whole team */
const workLeft = (c,x) => {const p=c.prods.find(p=>p.id===x.p);return p?Math.max(0,x.left-(p.built||0))*p.F/F1W:0};
const owedD = c => sum(c.cons,x=>workLeft(c,x))/Math.max(.1,teamWork(c)*.75);
const tooLate = c => {let t=0;for(const x of [...c.cons].sort((a,b)=>a.due-b.due)){t+=workLeft(c,x)/Math.max(.1,teamWork(c)*.75);if(t>x.due-S.day)return true}return false};
const owedW = c => c.cons.length?` You still owe other buyers about ${pl(Math.max(1,Math.ceil(owedD(c))),'day')} of work.`:'';
/* teams */
const sqs = c => c.sqs??=[{id:0,f:'pub',ps:[]}], sqOf = (c,id) => sqs(c).find(k=>k.id==(id||0))||sqs(c)[0];
const starOf = (c,x) => sqs(c).find(k=>k.id&&k.ps.includes(x.id)), sellerOf = (c,x) => starOf(c,x)||sqs(c)[0];
const sqSells = (c,k) => itemsOf(c).filter(x=>sellerOf(c,x)===k), sqIn = (c,k) => repsOf(c).filter(w=>sqOf(c,w.sq)===k);
const sqN = (c,k) => k.id?esc(sqSells(c,k).map(x=>x.n).join(' and ')||'Extra')+' team':'general team';
const sqT = (c,k) => k.id?sqN(c,k):'General team';
const canDo = (c,k,f) => sqSells(c,k).filter(f==='pub'?toPub:f==='con'?toBig:()=>true);
const pushOf = l => sum(l,workOf);
// Suits sell one at a time by chance, so a team that sells them makes that chance bigger, and so does wanting them
const markPush = (c,m) => {const k=repsOf(c).length?sellerOf(c,m):null;return (1+.6*egOf(m)/100)*(k?.f==='pub'?1+Math.min(1.5,.25*pushOf(sqIn(c,k))):1)};
// Customers the teams find, on top of the ones who come by themselves. ds = [product, how many people want it, quality, price, how many would if everybody knew you]
function factReps(c,ds){for(const d of ds)d[5]=0;if(!repsOf(c).length)return;
 for(const k of sqs(c)){if(k.f!=='pub')continue;const l=ds.filter(d=>sellerOf(c,d[0])===k),u=d=>d[0].F/F1W,base=sum(l,d=>d[1]*u(d)),room=sum(l,d=>Math.max(0,d[4]*PUBR-d[1])*u(d)),x=room>0?room*(1-Math.exp(-pushOf(sqIn(c,k))*CALLS/room)):0;
  if(x>0)for(const d of l){d[5]=x*Math.max(0,d[4]*PUBR-d[1])/room;d[1]+=d[5]}}}
// Every morning, after everything was made and sold
function factDay(c,o,ds,cost){
 for(const [p,w,q,r] of ds)if(p.last>0)p.lik=(p.lik??50)+(cl(50+(q-1)*120-(r-1)*60,5,95)-(p.lik??50))*.05;
 for(const x of itemsOf(c)){
  if(hidden(x)&&x.shw>0&&(isMk(x)?!x.pat:x.own)&&!x.copied&&Math.random()<Math.min(.1,.008*x.shw)*(x.pat===-1?.15:x.pat>0?.5:1)){if(isMk(x)){x.copied=1;mail('Daily Bugle','news','Somebody copied '+x.n,'They saw you show it, and you never patented it. Buyers have a cheaper one to look at now.',[['See your suits','co|'+c.id+'|suit']])}else if(!copyIt(c,x))continue;x.eg=egOf(x)*.7}
  // When enough of them want it, some come to you by themselves
  if(!isMk(x)&&toBig(x)&&egOf(x)>=25&&c.leads.length<3&&!c.ceo&&Math.random()<egOf(x)/100*.25){const l=findBuyer(c,x,topBuy(c));if(l)mail(l.b,'business','We want your '+x.n,`We’ve seen what it does. We’d like ${l.n} of them. Let’s talk before day ${l.end}.`,[['See the contract','co|'+c.id+'|deals']])}}
 if(!c.grew&&c.team.length>=SMMIN&&!c.sm&&!c.ceo){c.grew=1;mail(c.n,'business','You’re not that small anymore',`${pl(c.team.length,'person','people')} work at ${c.n} now, and ${smCand(c).n} wants to be your sales manager. They run salespeople who sell what you make.\n\nYou don’t have to do it.`,[['Meet '+smCand(c).n,'co|'+c.id+'|sales']])}
 if(c.sm){let cut=0;for(const k of sqs(c))cut+=sqDay(c,k,ds);if(cut>=1)cost.push(['The salespeople’s part',cut]);
  c.sm.did=[];if(c.sm.tr)for(const w of smTeach(c)){const f=trainFee2(w);if(c.funds<f+wage(c)*2)break;cost.push(['Training',f]);w.sk++;if(w.pay>=5)w.pay=round5(w.pay+300*.06);c.sm.did.push(w.n)}}
 for(const x of itemsOf(c))delete x.got}
// One team's day. Returns what the salespeople get from what they sold
function sqDay(c,k,ds){
 const l=sqIn(c,k),T=pushOf(l),mine=sqSells(c,k),can=canDo(c,k,k.f);k.y='';if(!l.length)return 0;
 // Contracts and suits. What people buy in the store only counts for the customers the team found
 let money=sum(mine,x=>isMk(x)||k.f!=='pub'?x.got||0:0);
 if(!can.length)k.y='Had nothing to sell';
 else if(k.f==='pub'){let n=0;for(const d of ds)if(d[5]>0&&sellerOf(c,d[0])===k){const s=d[5]*Math.min(1,d[0].last/Math.max(d[1],1e-9));n+=s;money+=s*d[0].price}k.y=n>=.5?`Sold ${Math.round(n)} yesterday`:can.some(isMk)?'Looking for a buyer':'Sold nothing yesterday'}
 else if(k.f==='demo'){for(const x of can){const e=egOf(x);if(e<70)addEg(x,T/can.length*2.2*easyQ(isMk(x)?1.1:prodQ(c,x))*(1-e/70));if(hidden(x))x.shw=(x.shw||0)+.15*T/can.length}k.y=can.every(x=>egOf(x)>=65)?'Every big buyer has seen it by now':can.every(x=>!isMk(x)&&prodQ(c,x)<.8)?'Buyers weren’t impressed. Make it better first':`Showed it to ${pl(Math.max(1,Math.round(T*2)),'buyer')} yesterday`}
 else{k.y='Still looking for a contract';const x=any(can),w=any(l).n;
  if(Math.random()<1-Math.exp(-T*.08*(.6+c.pop[0]/100)*(1+egOf(x)/100))){
   if(isMk(x)){const n=c.sof?.length||0;if(!c.out&&markV(x)>=sc0())suitOffer(c,x,'rep');if((c.sof?.length||0)>n)k.y='Found a contract'}
   else if(c.leads.length<3){const b=findBuyer(c,x,topBuy(c),w);if(b){k.y='Found a contract';
    if(c.ceo){c.leads=c.leads.filter(y=>y!==b);if(owedD(c)<4)c.cons.push({b:b.b,p:x.id,n:b.n,left:b.n,price:Math.round(b.rb[1]*.9),up:0,by:1,due:S.day+b.days})}
    else mail(w,'business','I found us a contract',`${b.b} wants ${b.n} × ${x.n} in ${b.days} days. I told them you’d talk to them before day ${b.end}.`,[['Take a look','co|'+c.id+'|deals']])}}}}
 return cutsOf(l,money)}

/* screens */
// One plain line: do you need more customers, or more workers?
const needW = c => {const r=c.rep,n=repsOf(c).length;return !r||!c.prods.length&&!c.marks?.length?'Give me a day to see how things go around here.':tooLate(c)?'We promised more than we can build in time. Don’t sign anything new, and get more workers or a machine.':owedD(c)>5?`We have ${Math.ceil(owedD(c))} days of contracts to build. That’s plenty for now.`:itemsOf(c).every(hidden)?'We’re not selling anything right now, so we’re only getting people curious.':r.want>r.cap*1.15?'People want more than we can build. We need more workers or a machine, not more salespeople.':r.cap>r.want*1.15?n?'The workers have time left. We need more customers.':'The workers have time left. Let me hire somebody to find them more to do.':'We sell about as much as we can build. I wouldn’t change a thing.'};
const forW = (c,x) => {const a=toPub(x),b=toBig(x),k=kd(c);return hidden(x)?'Not for sale yet':isMk(x)?a&&b?'One at a time, and contracts':a?'One at a time':'Contracts':a&&b?`${k.civ} and ${low1(k.big)}`:a?k.civ:k.big};
const itemRow = (c,x) => row(esc(x.n),egW(x),`<small>${forW(c,x)}</small>`,'sheet|fprod|'+x.id);
const sqRow = (c,k) => {const n=sqIn(c,k).length;return row(sqT(c,k),`${FOCUS[k.f]}. ${n?k.y||'Started today':'<span class="dn">Nobody’s on it</span>'}`,n?pl(n,'person','people'):'','sheet|fteam|'+k.id)};
const factView = c => {const l=itemsOf(c),m=c.sm,n=repsOf(c).length;
 return sec('Ads every day',card(adOpts(c)))+
 sec('Who can buy what',l.length?list(l.map(x=>itemRow(c,x)).join(''))+btn(c.showd===S.day?'You had a demonstration today':'Put on a demonstration, $2,000','show','b',!c.prods.length||c.showd===S.day||c.funds<2000):card('<p>You need something to make first.</p>'))+
 sec('Sales teams',!m?c.team.length<SMMIN?card(`<p>Once ${SMMIN} people work for you, you can hire a sales manager. They run salespeople who sell your products, find contracts or show off what you make.</p>`):smAsk(c,'Your people are good at building. Let me sell it.','hires and runs salespeople. They can find you customers, bring you contracts, or show off your products to big buyers.'):
  card(`<div class="aph">${smFace(m,'lg')}<div><h2>${m.n}</h2><p class="sm">Your sales manager</p></div></div><div class="chat">“${needW(c)}”</div>`)+list(sqs(c).map(k=>sqRow(c,k)).join(''))+(n&&sqs(c).length<=STARS&&sqSells(c,sqs(c)[0]).length>1?btn('Make a team for one product','sheet|fnew','w'):''))+
 sec('Who is it for?',card(aimOpts(c)))+sec('Your main shop',card(shopOpt(c)))+
 (m?sec(`What ${first(m)} does for you`,card(opt(!!m.tr,'smset|tr','Teaches salespeople',m.did?.length?names(m.did)+' got better yesterday':'One person a day, for the normal fee')+btn(`Let ${first(m)} go`,'sheet|smout','w'))):'')};
SH.fprod = id => {const c=S.co,x=itemOf(c,id);if(!x)return '';const k=kd(c),mk=isMk(x),own=mk||x.own,pat=mk?x.pat:x.pat;
 return `<h2>${esc(x.n)}</h2>${!mk&&!x.big?kv('In stores',likW(x)):''}${kv(k.big,egW(x))}<label>Who can buy it?</label>${mk?opt(toPub(x),'sheet|mark|'+x.id,'One at a time',toPub(x)?SBUY[x.sell][2]:'Pick who, and your price'):x.big?'':opt(!!x.on,'fto|'+x.id+'|pub',k.civ,k.shop+' sells it for you')}${opt(toBig(x),'fto|'+x.id+'|big',mk?'Contracts':k.big,'They ask for a contract, and you agree on a price')}
 ${hidden(x)?`<p class="warn in">You’re not selling it. You can still show it off, so they want it more and more.${own&&!x.copied&&!pat?' But the more you show it, the likelier a rival copies it.':''}</p>`:''}${own&&!x.copied&&!pat?btn(`Patent it, ${mk?short(mkPat(x)):'$4,000'}`,mk?'mkpat|'+x.id:'patent|'+x.id,'b',c.funds<(mk?mkPat(x):4000)):''}${x.copied?sm('A rival copied it.'):pat>0&&!mk?sm('Your patent is almost ready.'):pat?sm('Patented, so it’s much harder to copy.'):''}
 ${mk?x.built?btn('Show it to the world, $2,000','sheet|demoday|mark|'+x.id,'b',c.showd===S.day||c.funds<2000):sm('Build one, and you can show it to the world.'):btn('Put on a demonstration, $2,000','show|'+x.id,'b',c.showd===S.day||c.funds<2000)}
 ${repsOf(c).length?btn('Sold by the '+sqN(c,sellerOf(c,x)),'sheet|fwho|'+x.id,'w'):''}`};
// Turning a third or fourth product on needs a product manager, so that asks first
A.fto = (id,w) => {const c=S.co,x=itemOf(c,id);if(!x)return A.close();if(w==='big')x.nc=x.nc?0:1;else if(!isMk(x)&&!x.big)A.pon(id)};
SH.fwho = id => {const c=S.co,x=itemOf(c,id);if(!x)return '';const n=sellerOf(c,x);return `<h2>Who sells ${esc(x.n)}?</h2>${sqs(c).map(k=>opt(k===n,`fput|${x.id}|${k.id}`,sqT(c,k),FOCUS[k.f],'',k!==n&&k.id&&sqSells(c,k).length>=STARP)).join('')}${!starOf(c,x)&&sqs(c).length<=STARS?btn('Give it a team of its own','fnew|'+x.id,'b'):''}${btn('Back','sheet|fprod|'+x.id,'w')}`};
const dropSq = (c,k) => {for(const w of repsOf(c))if(w.sq===k.id)delete w.sq;c.sqs=sqs(c).filter(x=>x!==k)};
const takeItem2 = (c,x) => {const k=starOf(c,x);if(k){k.ps=k.ps.filter(i=>i!==x.id);if(!sqSells(c,k).length)dropSq(c,k)}};
A.fput = (id,k) => {const c=S.co,x=itemOf(c,id);k=sqOf(c,k);if(!x||sellerOf(c,x)===k||k.id&&sqSells(c,k).length>=STARP)return;takeItem2(c,x);if(k.id)k.ps.push(x.id);sheet('fteam',k.id)};
SH.fnew = () => {const c=S.co;return `<h2>A team for which product?</h2><p>The general team sells everything else.</p>${list(sqSells(c,sqs(c)[0]).map(x=>row(esc(x.n),egW(x),'','fnew|'+x.id)).join(''))}`};
A.fnew = id => {const c=S.co,x=itemOf(c,id);if(!x||!c.sm||starOf(c,x)||sqs(c).length>STARS)return A.close();const k={id:++S.nid,f:toPub(x)?'pub':toBig(x)?'con':'demo',ps:[x.id]};c.sqs.push(k);sheet('fteam',k.id)};
SH.fteam = id => {const c=S.co;if(!c.sm)return '';const k=sqOf(c,id),l=sqIn(c,k),its=sqSells(c,k),big=low1(kd(c).big),F=[['pub',its.some(isMk)&&its.every(isMk)?'They look for people who want one':'They find customers, on top of your ads','Nobody can buy it that way right now'],['con','They bring you buyers, and you make the deal','You don’t take contracts for it right now'],['demo','They let big buyers try it. The more they want it, the better your deals','']];
 return `<h2>${sqT(c,k)}</h2><p>${k.id?'They only sell this.':'They sell everything that doesn’t have a team of its own.'}${l.length?` ${k.y?k.y+'.':'They start today.'}`:''}</p><label>What do they do?</label>${F.map(([f,s,no])=>{const ok=canDo(c,k,f).length;return opt(k.f===f,`ffoc|${k.id}|${f}`,FOCUS[f],ok?s:no,'',!ok&&k.f!==f)}).join('')}
 <p class="lab">Salespeople</p>${l.length?list(l.map(w=>repRow(c,w)).join('')):sm('Nobody yet.')}${btn('Hire a salesperson','sheet|rephire|'+k.id,'b',repFull(c))}${k.id&&!l.length&&repsOf(c).length?btn('Move somebody here','sheet|fmove|'+k.id,'w'):''}
 ${its.length?`<p class="lab">What they sell</p>${list(its.map(x=>itemRow(c,x)).join(''))}`:''}${k.id?(its.length<STARP&&itemsOf(c).length>its.length?btn('Add another product','sheet|fadd|'+k.id,'w'):'')+btn('Break up this team','fsplit|'+k.id,'r'):''}`};
A.ffoc = (id,f) => {const c=S.co,k=sqOf(c,id);if(FOCUS[f]&&canDo(c,k,f).length){k.f=f;k.y=''}};
SH.fadd = id => {const c=S.co,k=sqOf(c,id);return `<h2>Add a product</h2>${list(itemsOf(c).filter(x=>sellerOf(c,x)!==k).map(x=>row(esc(x.n),`Sold by the ${sqN(c,sellerOf(c,x))}`,'',`fput|${x.id}|${k.id}`)).join(''))}`};
SH.fmove = id => {const c=S.co,k=sqOf(c,id);return `<h2>Who moves?</h2>${list(repsOf(c).filter(w=>sqOf(c,w.sq)!==k).map(w=>row(w.n,'On the '+sqN(c,sqOf(c,w.sq)),'Debate '+w.sk,`fgo|${w.id}|${k.id}`,face({sd:w.sd,fm:70}))).join(''))}`};
SH.repmove = id => {const c=S.co,w=repsOf(c).find(w=>w.id==id);return w?`<h2>Where should ${first(w)} go?</h2>${sqs(c).map(k=>opt(sqOf(c,w.sq)===k,`fgo|${w.id}|${k.id}`,sqT(c,k),FOCUS[k.f])).join('')}`:''};
A.fgo = (w,k) => {const c=S.co,p=repsOf(c).find(x=>x.id==w);if(!p)return A.close();k=sqOf(c,k);if(k.id)p.sq=k.id;else delete p.sq;sheet('fteam',k.id)};
A.fsplit = id => {const c=S.co,k=sqOf(c,id);if(k.id)dropSq(c,k);U.sheet=null};
