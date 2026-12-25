'use strict';
/* Dividends: the only way profit gets out of a company. The company pays, and every owner gets their part.
   c.dv is the part of each day's profit that goes out by itself, in percent. */

// Only whoever runs the company decides. If you were voted out, hired a CEO or only bought a small part, that isn't you
const canDiv = c => !c.out&&!c.ceo;
const dvOf = c => c.out?60:c.ceo&&(c.city||c.minor)?100:c.dv||0;
// What a company can pay out. An investment firm can't touch what it owes its investors
const dvFree = c => Math.max(0,Math.floor(c.funds-(c.iv?.owe||0)));
// What the owners judge the CEO by. The cash in a business you bought isn't part of that
const vVal = c => c.t==='Corp'&&c.priv?c.val:coVal(c);
// You can buy or sell shares of a city company in the middle of the day
const ownNow = c => {if(isStk(c))c.own=Math.round(pctOf(c.k)*10)/10;return c.own};
/* Pays n out of the company and gives back what you got */
function payDiv(c,n){ownNow(c);n=Math.min(Math.round(n),dvFree(c));if(!(n>0)||!(c.own>0))return 0;const v=vVal(c),me=Math.round(n*c.own/100);
 c.funds-=n;tx('Dividend from '+c.n,me);for(const i of c.inv||[])if(i.pid)i.due=(i.due||0)+n*i.p/100;
 if(c.raised)c.raised=Math.max(0,c.raised-(n-me)); // investors who got their money back don't get it twice
 if(c.v0&&v>0)c.v0=Math.max(1,c.v0*vVal(c)/v); // the company is worth less now, but nobody votes you out for paying them
 return me}
const autoDiv = c => {const p=c.rep?.profit||0;if(p>0)c.rep.div=payDiv(c,p*dvOf(c)/100)};
// Other players who own a part. Theirs already came out of the company, and goes to their phone
const sendDue = (c,all) => {for(const v of c.inv||[])if(v.pid&&(all||v.due>=1)){const n=Math.round(v.due||0);v.due=0;pSend(v.pid,'div',{c:c.id,v:Math.round(Math.max(0,coVal(c)*v.p/100))},n,'Your part of '+clean(c.n))}};
/* Companies from before dividends keep paying what they always paid */
function dvFix(){const l=S.cos.filter(c=>c.dv==null);if(!l.length)return;
 for(const c of l){c.dv=c.t==='Corp'?c.ceo?100:c.pay??60:c.own<100?60:0;for(const v of c.inv||[])if(v.pid&&v.due)c.funds-=v.due}
 mail('New Bricktrons Bank','business','Your companies pay dividends now',`Profit stays in the company until it pays a dividend, and every owner gets their part. Open a company and tap Dividends to pay one or to change how much goes out by itself.\n\nNothing changed about what you get today:\n${l.map(c=>`${c.n}: ${dvOf(c)}% of each day’s profit`).join('\n')}`,[['Open Business','open|business']])}

const dvAsk = c => {const a=Math.max(0,+D.dva||0);return Math.round(D.dvm==='co'?a:a*100/c.own)};
LIVE.div = () => {const c=S.co;if(!c)return '';const n=dvAsk(c),f=dvFree(c),r=c.rep?.out||0;if(!n)return 'Type an amount to see who gets what.';
 if(n>f)return `<b class="dn">That takes ${usd(n)} from the company, and it can pay ${usd(f)}.</b>`;
 const l=(c.inv||[]).map(i=>[esc(i.n),i.p]),x=100-c.own-sum(l,i=>i[1]);if(x>.05)l.push(['Everybody else',x]);
 return [['The company pays',n],[`You, ${+c.own.toFixed(1)}%`,n*c.own/100],...l.map(i=>[`${i[0]}, ${+i[1].toFixed(1)}%`,n*i[1]/100])].map(i=>kv(i[0],usd(i[1]))).join('')+(f-n<r?`<p class="warn in">That leaves ${usd(c.funds-n)}. Yesterday it spent ${usd(r)}.</p>`:'')};
A.div = () => {D.dva='';D.dvm??='me';sheet('div')};
// Moving the lever keeps the same dividend, just counted the other way
A.dvm = m => {const c=S.co;if(!c||m===D.dvm)return;const n=dvAsk(c);D.dvm=m;D.dva=n?Math.round(m==='co'?n:n*c.own/100):''};
A.dvall = () => {const c=S.co,f=dvFree(c);D.dva=D.dvm==='co'?f:Math.floor(f*c.own/100)};
SH.div = () => {const c=S.co;if(!c)return '';ownNow(c);const f=dvFree(c),me=D.dvm!=='co',p=c.rep?.profit||0;
 if(!canDiv(c))return `<h2>Dividends</h2><p>${c.out?'You were voted out, so the new CEO decides.':`${c.mgp?esc(c.mgp):'Somebody else'} runs ${esc(c.n)}, so you can’t pay a dividend.`} ${dvOf(c)?`${dvOf(c)}% of each day’s profit goes to the owners, and you get your ${+c.own.toFixed(1)}% of that.`:'No profit goes out by itself right now, so it all stays in the company.'}</p>${c.out?sm('Buy back more than half to take over again.'):c.city||c.minor?'':btn('Run it myself','ceo|'+c.id,'b')}${btn('OK','close','yl')}`;
 return `<h2>Pay a dividend</h2><p>${esc(c.n)} can pay out <b>${usd(f)}</b>. Every owner gets their part.${c.iv?.owe?' The rest belongs to your investors.':''}</p><div class="lever ${me?'':'r'}">${[['me','What I get'],['co','What the company pays']].map(x=>`<button data-a="dvm|${x[0]}" aria-pressed="${D.dvm===x[0]}">${x[1]}</button>`).join('')}</div>${num('dva',Math.max(50,round5(f*.05)),'div',me?'What I get':'What the company pays')}<button class="lnk" data-a="dvall" ${f<1?'disabled':''}>All of it</button><div class="card key">${live('div')}</div>${btn('Pay it out','divgo','b',f<1)}
 <h3 class="sh3">By itself, every day</h3><label for="dvs">Pay out <output id="dvso">${dvOf(c)}</output>% of the profit</label><input id="dvs" type="range" min="0" max="100" step="5" value="${dvOf(c)}" data-c="dv" data-n="1">${sm(!dvOf(c)?'All of the profit stays in the company until you pay a dividend.':(p>0?`Yesterday’s profit was ${usd(p)}, so you’d get ${usd(p*dvOf(c)/100*c.own/100)}. `:'')+'Nothing goes out on days that lose money.')}`};
A.divgo = () => {const c=S.co;if(!c||!canDiv(c)||S.apoc||!(ownNow(c)>0))return A.close();const n=dvAsk(c),f=dvFree(c);if(n<1)return sheet('say','How much?','Type an amount first.','OK','sheet|div');if(n>f)return sheet('say','The company can’t pay that',`That takes ${usd(n)}, and ${esc(c.n)} can pay out ${usd(f)}.`,'Try again','sheet|div');
 const me=payDiv(c,n);sendDue(c);D.dva='';sheet('say','Dividend paid',`${esc(c.n)} paid ${usd(n)}. ${c.own<100?`Your ${+c.own.toFixed(1)}% is ${usd(me)}, and it’s in your bank.`:'All of it is in your bank.'}`)};
const divBox = c => sec('Dividends',card(`<p>${dvOf(c)?`<b>${dvOf(c)}%</b> of each day’s profit goes to the owners.`:'All of the profit stays in the company until you pay a dividend.'}</p>${btn(canDiv(c)?'Pay a dividend':'How it works','div','b')}`));
