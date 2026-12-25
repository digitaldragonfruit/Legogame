'use strict';
/* The Food app: what every food costs, how long it lasts, and which places sell it. You still have to go there to buy it. */
G.food='<path d="M3 10.500C3 6 7 3 12 3s9 3 9 7.500zM2 12.500h20v3H2zM3 17.500h18V19a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 19z"/>';
APPS.push({id:'food',n:'Food',c:'#4f7300',req:'Comes with every phone',d:'Every food in the city, what it costs and where to buy it.',ok:()=>1});
HELP.food = ['Food','You eat 1 day of food a day. Pick something to see who sells it, then put your minifigure there and pay.\n\nThe list starts with the best deal: the most days of food for your money. Eat the same food 3 times in a row and you get sick.\n\nOn Nightmare, leftovers go bad after 2 days, so buying a lot at once is a waste.'];
const soldAt = f => Object.keys(BLD).filter(b=>BLD[b].do.some(d=>d[1]==='eat|'+f));
// Days you really get out of it. When leftovers go bad, you only eat today's and what still keeps
const foodUse = f => M().keep?Math.min(FOOD[f][1],M().keep+1):FOOD[f][1];
// Best deal first. Beer makes you hungrier, so it goes last
const foodRank = () => Object.keys(FOOD).filter(f=>soldAt(f).length).sort((a,b)=>(FOOD[b][1]>0)-(FOOD[a][1]>0)||foodP(a)/foodUse(a)-foodP(b)/foodUse(b));
const foodGives = f => f==='Beer'?'You feel less pain, and hungrier':foodD(FOOD[f][1])+' of food';
// The next one would be the third in a row
const third = f => f!=='Beer'&&!S.gene&&S.meals.length>1&&S.meals.slice(-2).every(m=>m===f);
const andL = l => l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
const foodRow = (f,here) => row(f,`${foodGives(f)}${here?'':'<br>'+andL(soldAt(f).map(nm))}${third(f)?'<br><span class="dn">A third one in a row makes you sick</span>':''}`,usd(foodP(f)),here?`at|${S.at}|eat~${f}`:'sheet|foodat|'+f);
V.food = () => {const l=foodRank(),h=l.filter(f=>soldAt(f).includes(S.at)),bad=badTonight();
 return hd('food','Food',`<div class="big">${pl(S.food,'day')}<span class="un2"> of food</span></div><p>${S.food<1?'That’s not enough for tonight. Buy something.':'You eat 1 day of food a day.'}</p>`)+
  (S.sick?`<div class="warn red"><b>You’re sick.</b> The hospital sells pills.${btn('Go to the hospital','at|hosp|pills','w')}</div>`:'')+
  (bad?`<div class="warn"><b>${foodD(bad)} of your food goes bad tonight.</b></div>`:'')+
  (trackM()<1?sm(`Hard track doubles food prices until ${trackEnd()}. Cooking at home costs the same.`):'')+
  (h.length?sec('You’re at '+nm(S.at),list(h.map(f=>foodRow(f,1)).join(''))):'')+
  sec('At home',list(hasF('Stove')?row('Cook at home',S.cookd===S.day?'You cooked today':'2 days of food',usd(50*M().food),S.cookd===S.day?'':'cook1'):row('Cook at home',`2 days of food for ${usd(50*M().food)}, once a day. You need a stove first, ${usd(sP(FURN.Stove[0]))} at ${nm('shakes')}`,'','at|shakes|sheet~fshop~shakes')))+
  sec('All food, best deal first',list(l.map(f=>foodRow(f)).join('')))};
SH.foodat = f => {const l=soldAt(f).sort((a,b)=>(b===S.at)-(a===S.at));
 return `<h2>${f}, ${usd(foodP(f))}</h2><p>${foodGives(f)}.${M().keep&&FOOD[f][1]>foodUse(f)?` Leftovers go bad after ${pl(M().keep,'day')}, so you’ll only eat about ${foodUse(f)} of them.`:''}</p>${third(f)?'<p class="warn in">You just had this twice. A third one in a row makes you sick.</p>':''}<p class="lab">Where do you want to buy it?</p><div class="tiles buy">${l.map(b=>`<button data-a="at|${b}|eat~${f}"><img src="img/${BLD[b].i}.webp" alt=""><b>${nm(b)}${areaOf(b)===nm(b)?'':`<small>${areaOf(b)}</small>`}</b>${b===S.at?'<i>You’re here</i>':''}</button>`).join('')}</div>`};
