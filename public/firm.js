'use strict';
/* Investment firms. Investors give you money and only want it back, plus what you promised, on the day you promised.
   What you do with it until then is up to you.
   c.iv: prom, per and story are what you tell them. got is what they gave you, out is how much of it you took out of the firm, owe is what you still have to pay back,
   days is how long you have, late is how many days you're late, rep is your reputation. */

const PUT = {hold:['Nothing','It just sits there, ready to use',0,0],safe:['Bank bonds','About 1% a day. Almost never drops',.009,.004],mix:['City stocks','About 2% a day. Some days drop 5%',.021,.05],wild:['Risky startups','About 3% a day. Can drop 20% overnight',.03,.15]};
// Firms from before never wrote down what they got, but it follows from the promise
const ivGot = v => v.owe?v.got||Math.round(v.owe*100/PROM[v.prom][0]):0;
// What's left of their money that you can still use
const ivFree = c => {const v=c.iv;return v?.owe&&!v.late&&canDiv(c)?Math.max(0,Math.floor(Math.min(c.funds,ivGot(v)-(v.out||0)))):0};
// What a firm is worth to you. Below zero when you spent the money and still owe it
const ivRaw = c => {const v=c.iv,x=v.owe&&!v.late?(v.owe-ivGot(v))/PERI[v.per][0]:0;return 20*Math.max(0,steady(c)-x)+c.funds-(v.owe||0)};
const ivDebt = () => sum(S.cos.filter(c=>c.t==='Investing'),c=>Math.max(0,-ivRaw(c)));
const ivTrue = v => [()=>S.props.length>0,()=>Object.values(S.own).some(x=>x>0),()=>S.cos.some(x=>x.t==='Manufacturing'),()=>S.cos.some(x=>x.t==='Service'||x.t==='Software'),()=>true][v.story]();
const persu = v => PROM[v.prom][1]+PERI[v.per][1]+STORY[v.story][1];
const ivTrust = () => !S.noinv&&!S.cos.some(c=>c.iv&&c.iv.rep<1);
// If you were voted out, only what you took yourself is on you
const ivBank = c => Math.max(0,Math.floor(c.out?Math.min(S.bank,c.iv.out||0):S.bank));
// Carson's own rule, on nightmare only: a roll every day, and on a 1 or 2 a lie is found right away. Everywhere else it takes three checks
const ivHard = () => S.mode==='nightmare';
// Being nice to customers and reporters only helps while there's something to talk about: you have investors, or you just paid them
const ivBusy = v => v.owe>0||v.rep<1||S.day-(v.paid??-99)<=3;
const ivRep = v => +v.rep.toFixed(1);
const ivHit = n => Math.max(1,Math.ceil(n/10000));

/* paying them back */
const ivClear = c => {const v=c.iv;Object.assign(v,{owe:0,got:0,out:0,days:0,late:0,look:0,told:0});if(ivTrue(v))v.lie=0};
// Pays n: first what you took, from your bank, then the firm, and whatever is missing from your bank
function ivPay(c,n){const v=c.iv,f=Math.max(0,c.funds),b=ivBank(c);n=Math.min(Math.round(n),Math.floor(f+b));if(!(n>0))return 0;
 const mine=Math.max(0,Math.ceil(n-f),Math.min(v.out||0,b,n));if(mine)tx('Paid the investors of '+c.n,-mine);c.funds-=n-mine;v.out=Math.max(0,(v.out||0)-mine);v.owe=Math.max(0,v.owe-n);return n}
function ivDue(c,o){const v=c.iv,late=v.late;
 if(Math.max(0,c.funds)+ivBank(c)>=v.owe){const n=ivPay(c,v.owe),g=late?0:PERI[v.per][2];ivClear(c);v.rep+=g;v.paid=S.day;o.push([`${esc(c.n)} paid its investors ${usd(n)}${late?', late. They’re done with you, but they’re not angry anymore':'. They’re happy, and your reputation went up by '+g}.`]);return}
 // The firm hands over what it has. Your own bank waits until you say so
 const p=Math.min(Math.max(0,Math.floor(c.funds)),v.owe),h=ivHit(v.owe-p);c.funds-=p;v.owe-=p;v.late=(late||0)+1;v.rep-=h;
 if(v.rep<-1&&v.late>1&&!c.out)return ivSue(c,o); // you always get one day to fix it
 o.push([`${esc(c.n)} still owes its investors ${usd(v.owe)}. Reputation went down by ${h}.`]);
 if(!late)mail('Your investors','business','Where is our money?',`You were ${usd(v.owe)} short, and everybody is talking about it. It costs you ${pl(h,'point')} of reputation a day until you pay. ${v.rep<-1?'Pay us today, or we’re taking you to court.':'If your reputation drops below -1, we’re taking you to court.'}`,[['Pay them','co|'+c.id]])}
// The end of the line: they take what they can find, and the rest is written off
function ivTake(c,o){const v=c.iv;ivPay(c,v.owe);if(c.out){const left=v.out?v.owe:0;ivClear(c);return left}
 for(const x of S.cos)if(v.owe>0&&x!==c&&x.t!=='Corp'&&!x.iv&&x.own>0&&!x.out){const g=payDiv(x,Math.min(Math.ceil(v.owe*100/x.own),dvFree(x)-(x.rep?.out||0)));if(g){o.push([`Your investors took ${usd(g)} out of ${esc(x.n)}`]);ivPay(c,g)}}
 for(const k in S.own){const q=S.own[k],p=S.px[k].at(-1);if(v.owe<1||!(q>0))continue;const n=Math.min(q,Math.ceil(v.owe/p*1.25)),g=n*p*(1-.175*n/stk(k)[2]);S.own[k]-=n;push(k,n,-1);tx('Your investors sold your '+k+' shares',g);o.push(['Your investors sold '+pl(n,'share')+' of '+k,g]);ivPay(c,v.owe)}
 if(v.owe>0){sellOff(v.owe,o);ivPay(c,v.owe)}
 for(const p of S.plots.filter(p=>p.own))if(v.owe>0){const g=LAND[p.i][1]*.8;S.plots=S.plots.filter(x=>x!==p);tx('Your investors sold '+LAND[p.i][0],g);o.push(['Your investors sold '+LAND[p.i][0],g]);ivPay(c,v.owe)}
 const left=v.owe;ivClear(c);return left}
function ivCase(c,ev=['Unpaid investors',4]){const n=-1-c.iv.rep;if(n<1||S.cases.some(k=>k.title==='Fraud'&&k.vs==='Your investors'))return;startCase({role:'accused',title:'Fraud',vs:'Your investors',ev:[ev],jail:cl(2*n,2,40)});lawyer(`The investors of ${c.n} want you charged with fraud.`,S.kase)}
function ivSue(c,o){const left=ivTake(c,o);headline(c.n+' didn’t pay its investors',left>=1?short(left)+' is gone.':'A judge had to make them.');mail('Your investors','business','We’re done waiting',`A judge let us take what you owed from your bank, your companies and your things. ${left>=1?`We never got the last ${usd(left)}.`:'That covered all of it.'}\n\nDon’t ask anybody for money for a long time.`);ivCase(c)}
// Closing, bankruptcy or losing the firm doesn't make them go away
function ivGone(c){if(!c.iv)return;if(c.iv.owe){const o=[],left=ivTake(c,o);if(left>=1){c.iv.rep-=ivHit(left);ivCase(c)}
  mail('Your investors','business','We came for our money',`${c.n} is gone, so we took what it owed us from you. ${left>=1?`We’re still missing ${usd(left)}, and we won’t forget it.`:'You don’t owe us anything now.'}${o.length?'\n\n'+o.map(x=>x[0].replace(/<[^>]*>/g,'')+(x[1]?', '+usd(x[1]):'')+(/[.]$/.test(x[0])?'':'.')).join('\n'):''}`)}
 if(c.iv.rep<1)S.noinv=1}

/* one day */
function investDay(c,o){
 const v=c.iv,m=M(),p=PUT[v.put||'safe'],g=p[2]?Math.max(0,c.funds)*(p[2]*(1.15-.08*m.start)+rnd(-p[3],p[3])*(m.start>1?1.1:1)):0,cost=[['Office',200]];v.grow=g;
 let x=0;if(v.owe){v.days--;if(v.days<=0&&!v.late){x=v.owe-ivGot(v);cost.push(['What you promised on top',x])}}
 report(c,g,cost,0,0,0);c.funds+=x; // it leaves the firm below, together with the rest
 if(v.owe&&ivTrue(v)===false&&!v.told&&Math.random()<(ivHard()?1/3:.2)){v.look=(v.look||0)+1;if(v.look>=3||ivHard()){v.look=0;v.told=1;v.lie=0;v.rep=ivHard()?v.rep-50:Math.min(v.rep,Math.max(0,v.rep-50));headline(c.n+' lied to its investors','The money isn’t where they said.');mail('Daily Bugle','news','Your books didn’t add up','You told people the money was in something you don’t own. Your reputation is ruined, and you still have to pay them back.');if(ivHard())ivCase(c,['The books don’t match',3])}}
 if(v.owe&&v.days<=0)ivDue(c,o);
 else if(v.owe&&v.days===1&&Math.max(0,c.funds)+Math.max(0,S.bank)<v.owe)mail('Your investors','business','See you tomorrow',`You owe us ${usd(v.owe)} tomorrow. Between ${c.n} and your bank, you’re ${usd(v.owe-Math.max(0,c.funds)-Math.max(0,S.bank))} short.`,[['Open the company','co|'+c.id]]);
 c.rs=[v.late?'“They still have my money.”':v.rep>25?'“My cousin doubled her savings there.”':v.rep>4?'“I don’t know what they do with it. They paid me back on time.”':'“I don’t know them well enough.”']}

/* the page */
const ivView = c => {const v=c.iv,out=v.out||0,f=ivFree(c),t=!v.owe?sec('Your promise',card(`<p>Investors give you money. Use it for anything you want, and pay it back on time, plus what you promised on top. You keep the rest.</p><label for="ivp">Pay back</label><select id="ivp" data-iv="prom">${PROM.map((p,i)=>`<option value="${i}" ${i===v.prom?'selected':''}>${p[0]}% of what they gave you</option>`).join('')}</select><label for="ivd">After</label><select id="ivd" data-iv="per">${PERI.map((p,i)=>`<option value="${i}" ${i===v.per?'selected':''}>${pl(p[0],'day')}, +${p[2]} reputation</option>`).join('')}</select><label for="ivs">You tell them the money comes from</label><select id="ivs" data-iv="story">${STORY.map((p,i)=>`<option value="${i}" ${i===v.story?'selected':''}>${p[0]}</option>`).join('')}</select>${ivTrue(v)?'':'<p class="warn in">You don’t own any of that, so this is a lie until you do. '+(ivHard()?'They roll to check every day, and a 1 or 2 costs you 50 reputation. Below -1 you go to court.':'If somebody checks, your reputation is gone.')+'</p>'}${ivTrust()?`<p style="margin-top:12px"><b>Roll to see how much they give you.</b> Each point is about ${usd(persu(v)*v.rep*5)}.</p>${dice('raise')}`:'<p class="warn in">Your reputation is too low. Nobody will give you money.</p>'}`))
 :v.late?sec('You’re late',card(`<div class="big">${usd(v.owe)}</div><p>Your investors want their money. Until they get it, you lose ${pl(ivHit(v.owe),'point')} of reputation a day. ${v.rep<-1?'<b>Tomorrow they take you to court.</b>':'Below -1, they take you to court.'}</p>${btn('Pay them '+usd(Math.min(v.owe,Math.max(0,Math.floor(c.funds))+ivBank(c))),'ivpay','r',Math.max(0,c.funds)+ivBank(c)<1)}`))
 :sec('You owe your investors',card(`<div class="big">${usd(v.owe)}</div><p>Due in ${pl(v.days,'day')}. They don’t care what you do with the money, as long as they get paid.</p>${kv('They gave you',usd(ivGot(v)))}${kv('You took out',usd(out))}${kv('In the firm now',usd(c.funds))}${btn('Use the money','ivuse','b',f<1)}${out?btn('Put some back','sheet|fund','w'):''}${c.ceo?sm('A CEO runs this firm. Run it yourself to use the money.'):''}${ivTrue(v)||v.told?'':`<p class="warn in">You told them it’s in ${low1(STORY[v.story][0]).replace(/business$/,'businesses')}, and you don’t own any. Buy one before somebody checks.</p>`}${sm('On the last day, what you took comes out of your bank and the rest comes out of the firm. If one is short, the other covers it.')}`));
 return t+sec('Money you leave in the firm',card(Object.entries(PUT).map(([k,p])=>opt((v.put||'safe')===k,'ivput|'+k,p[0],p[1])).join('')+sm(`Reputation: ${ivRep(v)}. Paying people back on time makes it grow.`)))};
A.ivput = k => {if(PUT[k]&&S.co?.iv)S.co.iv.put=k};
A.raise = r => {r=val(r);const c=S.co,v=c?.iv;if(!v||v.owe)return;const g=ivTrust()?Math.round(persu(v)*v.rep*r*5):0;if(g<1)return sheet('say','Nobody trusts you','Your reputation is too low to raise money.');c.funds+=g;Object.assign(v,{got:g,out:0,late:0,look:0,told:0,owe:Math.round(g*PROM[v.prom][0]/100),days:PERI[v.per][0]});if(!ivTrue(v))v.lie=1;c.live=1;sheet('say',usd(g)+' came in',`You rolled a ${r}. Do whatever you want with it. You have to pay back ${usd(v.owe)} in ${pl(v.days,'day')}.`,'Use the money','ivuse')};
A.ivpay = () => {const c=S.co,v=c?.iv;if(!v?.owe||!v.late)return A.close();const n=ivPay(c,v.owe),left=v.owe;if(left<1)ivClear(c);sheet('say',left<1?'They got their money':'That’s part of it',left<1?`You paid ${usd(n)}. You were late, so your reputation doesn’t go up.`:`You paid ${usd(n)}, and you still owe ${usd(left)}.`)};

/* using their money: into your bank, where it's as good as yours, or straight into another company */
const ivTo = c => S.cos.filter(x=>x!==c&&!x.out&&!x.ceo&&!x.minor&&(x.t!=='Corp'||x.priv));
LIVE.iv = () => {const c=S.co;if(!c?.iv)return '';const n=Math.max(0,Math.round(+D.ivn||0)),f=ivFree(c),x=ivTo(c).find(x=>x.id==D.ivt);return !n?'Type an amount.':n>f?`<b class="dn">You can use up to ${usd(f)}.</b>`:kv(x?esc(x.n)+' gets':'Your bank gets',usd(n))+kv('Left in the firm',usd(c.funds-n))+kv('Due in '+pl(c.iv.days,'day'),usd(c.iv.owe))};
A.ivuse = () => {D.ivn=ivFree(S.co);D.ivt='';sheet('ivuse')};
A.ivall = () => {D.ivn=ivFree(S.co)};
SH.ivuse = () => {const c=S.co;if(!c?.iv)return '';const f=ivFree(c),l=ivTo(c);return f<1?SH.say('Nothing left to use',c.iv.owe?'You already took out everything your investors gave you, or it isn’t in the firm anymore.':'You don’t have any investors’ money right now.'):`<h2>Use the money</h2><p>Up to <b>${usd(f)}</b>. Buy a building, start something, bet it all. Nobody asks, as long as you pay it back on time.</p>${num('ivn',Math.max(50,round5(f*.05)),'iv','How much')}<button class="lnk" data-a="ivall">All of it</button>${l.length?`<label>Where to</label>${opt(!l.some(x=>x.id==D.ivt),'setd|ivt|','Your bank','Spend it on anything')}${l.map(x=>opt(x.id==D.ivt,'setd|ivt|'+x.id,esc(x.n),kName(x)+(x.own<100?`. You own ${+x.own.toFixed(1)}%`:''))).join('')}`:''}<div class="card key" style="margin-top:14px">${live('iv')}</div>${btn('Take it','ivgo','b')}`};
A.ivgo = () => {const c=S.co;if(!c?.iv||S.apoc)return A.close();const n=Math.round(+D.ivn||0),x=ivTo(c).find(x=>x.id==D.ivt);if(n<1)return sheet('say','How much?','Type an amount first.','OK','sheet|ivuse');if(n>ivFree(c))return sheet('say','That’s more than you have',`You can use up to ${usd(ivFree(c))} of your investors’ money.`,'Try again','sheet|ivuse');
 c.funds-=n;c.iv.out=(c.iv.out||0)+n;if(x)x.funds+=n;else tx('From the investors of '+c.n,n);D.ivn='';sheet('say',x?esc(x.n)+' has '+usd(n)+' more':usd(n)+' is in your bank',`Do whatever you want with it. Your investors get ${usd(c.iv.owe)} in ${pl(c.iv.days,'day')}.`)};
