'use strict';
// The home screen: which app goes where, folders, and dragging. Hold an app to start moving things.
// S.apps keeps the order. A folder sits where its first app is, and the first four things are the dock.
const FOLDN = {Money:['bank','stocks','market','loans'],Work:['jobs','freelance','business','empire'],People:['inbox','connect','family','party'],Home:['property','place','garage','food','pets','health'],City:['map','news','cityhall','fame'],Crime:['burner','court','scanner','secrets']};
const foldOf = x => String(x).startsWith('f:')?S.folds.find(f=>'f:'+f.id===x):null;
function homeItems(){
 // An app can disappear (after an apocalypse, for example), and a folder with one app is just that app
 S.folds=(S.folds||[]).map(f=>({...f,a:f.a.filter(has)})).filter(f=>f.a.length>1);
 return [...new Set(S.apps.map(id=>{const f=S.folds.find(f=>f.a.includes(id));return f?'f:'+f.id:id}))]}
const homeSet = l => {S.apps=l.flatMap(x=>foldOf(x)?.a||[x])};
// What letting go here would do: "in" a folder, "swap" with something across the dock's edge, or "before" and "after" it
const homeHow = (x,to,how) => {const l=homeItems();return how==='in'?foldOf(x)?'':'in':(l.indexOf(x)<4)!==(l.indexOf(to)<4)?'swap':how};
function homeMove(x,to,how){
 const l=homeItems();how=homeHow(x,to,how);if(x===to||!l.includes(x)||!l.includes(to)||!how)return;
 if(how==='in'){const f=foldOf(to);l.splice(l.indexOf(x),1);
  if(f)f.a.push(x);else{const id=Math.max(0,...S.folds.map(f=>f.id))+1;l[l.indexOf(to)]='f:'+id;
   S.folds.push({id,n:Object.keys(FOLDN).find(k=>FOLDN[k].includes(to)&&FOLDN[k].includes(x))||'Folder',a:[to,x]})}}
 else if(how==='swap'){const i=l.indexOf(x),j=l.indexOf(to);l[i]=to;l[j]=x}
 else{l.splice(l.indexOf(x),1);l.splice(l.indexOf(to)+(how==='after'?1:0),0,x)}
 homeSet(l)}
// Out of the folder and to the end of the home screen
function foldOut(id,only){const l=homeItems(),f=S.folds.find(f=>f.id==id);if(!f)return;const out=f.a.filter(a=>!only||a===only);f.a=f.a.filter(a=>!out.includes(a));
 const i=l.indexOf('f:'+f.id);if(f.a.length<2){S.folds=S.folds.filter(x=>x!==f);l.splice(i,1,...f.a)}homeSet([...l,...out])}

/* how it looks */
const badge = id => id==='inbox'?S.inbox.filter(m=>!m.r).length:id==='store'?APPS.filter(a=>ready(a.id)&&!S.seen['s'+a.id]).length:id==='court'?S.cases.filter(k=>k.day>=3).length:id==='business'?S.cos.filter(c=>choicesLeft(c)||c.board||c.riv.some(r=>r.war&&!r.seen)).length:id==='property'?(S.apoc?0:dueQ()):id==='garage'?S.veh.filter(v=>v.bare).length:id==='food'?(!S.apoc&&S.food<1?1:0):id==='connect'?(S.rift?1:0):id==='astra'?S.hal.filter(a=>!a.done).length+(S.cat?1:0)+(S.sq?1:0):id==='burner'?(S.lab?.q!=null?1:0):id==='secrets'?S.secr.length:id==='jobs'?(dutyK()&&!dutyDone()&&(!dutyNo()||canWork())&&!S.apoc?1:0):id==='place'?S.plots.filter(p=>p.u==='park'&&p.pd!==S.day).length:0;
const icon = (id,act,pic,n,b) => `<button class="app ${dropId===id?'drop':''}" data-a="${act}" data-hi="${id}">${pic}${b?`<span class="bdg">${b}</span>`:''}${n}</button>`;
const homeIcon = x => {const f=foldOf(x);return f?icon(x,'folder|'+f.id,`<span class="tile fo">${f.a.slice(0,4).map(id=>tile(id)).join('')}</span>`,esc(f.n),sum(f.a,badge)):icon(x,'open|'+x,tile(x,''),app(x).n,badge(x))};
const HOMEHINT = {'':'Drag an app to move it, or onto another app to make a folder.',in:'Let go to put it in a folder',swap:'Let go to trade places',before:'Let go to put it here',after:'Let go to put it here'};
// The tips show the first time somebody moves things on this phone. After that the bar only says what day it is
const homeBar = () => `<div class="hint ${homeTip?'':'day'}"><span>${homeTip?HOMEHINT['']:`<b>Day ${S.day}</b>${wday()}${S.night?' night':''}`}</span><button data-a="homeok">Done</button></div>`;
SH.folder = (id,ed) => {const f=(S.folds||[]).find(f=>f.id==id);if(!f)return '';
 return ed?`<h2>Change this folder</h2><label for="fon">Name</label><input id="fon" type="text" maxlength="14" value="${esc(f.n)}" data-fon="${f.id}">${list(f.a.map(a=>`<div class="row">${tile(a)}<span class="g"><b>${app(a).n}</b></span><button class="pill" data-a="foldout|${f.id}|${a}">Take out</button></div>`).join(''))}${btn('Done','close','yl')}${btn('Take everything out','foldout|'+f.id,'w')}`
  :`<h2>${esc(f.n)}</h2><div class="grid fog">${f.a.map(homeIcon).join('')}</div>${btn('Change this folder',`sheet|folder|${f.id}|1`,'w')}`};
document.addEventListener('change',e=>{const f=e.target.dataset?.fon&&S.folds.find(f=>f.id==e.target.dataset.fon);if(f)f.n=clean(e.target.value).slice(0,14)||f.n});
Object.assign(A,{folder(id){sheet('folder',id)},foldout(id,a){foldOut(id,a);if(!S.folds.some(f=>f.id==id))U.sheet=null},homeok(){homeEd=0}});

/* dragging. Nothing here runs unless a finger is on an app, and the screen isn't rebuilt while something is being dragged */
let homeEd=0,homeTip=0,homeDrag=null,homeUp=0;
const homeHeld = () => !!homeDrag?.on;
function homeStart(){const g=homeDrag,h=g.el.closest('.home');if(!h?.isConnected)return homeStop();
 clearTimeout(g.t);if(!homeEd){homeEd=1;homeTip=keep.get('hometip')||S.folds.length?0:1;keep.set('hometip',1);h.querySelector('.hint').outerHTML=homeBar()}h.classList.add('ed');g.on=1;g.home=h;g.hs=h.querySelector('.hs');g.dock=h.querySelector('.dock');g.hint=h.querySelector('.hint span');
 const r=g.el.querySelector('.tile').getBoundingClientRect();g.dx=r.left-g.x;g.dy=r.top-g.y;g.gh=g.el.querySelector('.tile').cloneNode(true);g.gh.classList.add('ghost');h.append(g.gh);g.hr=h.getBoundingClientRect();
 g.el.classList.add('gone');homeAim();g.raf=requestAnimationFrame(homeRoll)}
function homeAim(){const g=homeDrag;g.gh.style.transform=`translate(${g.x+g.dx-g.hr.left}px,${g.y+g.dy-g.hr.top}px) scale(1.12)`;
 if(!g.far)return;
 const box=g.y>=g.dock.getBoundingClientRect().top?g.dock:g.hs;let to=null,best=1e9,how='';
 for(const el of box.querySelectorAll('.app')){const r=el.firstElementChild.getBoundingClientRect(),x=g.x-r.left-r.width/2,y=g.y-r.top-r.height/2,d=x*x+y*y*1.2;if(d<best){best=d;to=el;how=Math.abs(x)<22&&Math.abs(y)<30?'in':x<0?'before':'after'}}
 if(to===g.el)to=null;
 let does=to?homeHow(g.id,to.dataset.hi,how):'';if(to&&how==='in'&&!does){how='after';does=homeHow(g.id,to.dataset.hi,how)}
 if(g.to!==to||g.does!==does){g.to?.classList.remove('m-in','m-swap','m-before','m-after');if(does)to.classList.add('m-'+does);if(homeTip)g.hint.textContent=HOMEHINT[does]}
 g.to=to;g.does=does;g.how=how}
// Near the top or bottom edge, the apps scroll by themselves
function homeRoll(t){const g=homeDrag;if(!g?.on)return;const r=g.hs.getBoundingClientRect(),dt=Math.min(40,t-(g.last||t));g.last=t;
 const v=!g.far||g.y>=g.dock.getBoundingClientRect().top?0:g.y>r.bottom-34?1:g.y<r.top+24?-1:0;
 // Only after staying there a moment, so passing by on the way to the dock doesn't scroll
 g.wait=v?(g.wait||0)+dt:0;if(g.wait>300){const was=g.hs.scrollTop;g.hs.scrollTop+=v*Math.max(1,dt*.42);if(g.hs.scrollTop!==was)homeAim()}
 g.raf=requestAnimationFrame(homeRoll)}
function homeStop(drop){const g=homeDrag;if(!g)return;homeDrag=null;clearTimeout(g.t);if(!g.on)return;
 cancelAnimationFrame(g.raf);homeUp=Date.now();if(drop&&g.does&&g.to){homeMove(g.id,g.to.dataset.hi,g.how);document.dispatchEvent(new Event('home-moved'))}
 draw()}
document.addEventListener('pointerdown',e=>{if(homeDrag){if(homeDrag.on)return;homeStop()}
 const el=!e.button&&e.target.closest?.('.home .app');if(!el||homeEd&&!e.target.closest('.tile'))return;
 homeDrag={id:el.dataset.hi,el,p:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:homeEd?0:setTimeout(homeStart,420)}});
document.addEventListener('pointermove',e=>{const g=homeDrag;if(!g||e.pointerId!==g.p)return;g.x=e.clientX;g.y=e.clientY;
 if(Math.hypot(g.x-g.x0,g.y-g.y0)>8)g.far=1;
 if(g.on)homeAim();else if(g.far)homeEd?homeStart():homeStop()});
document.addEventListener('pointerup',e=>{if(e.pointerId===homeDrag?.p)homeStop(1)});
document.addEventListener('pointercancel',e=>{if(e.pointerId===homeDrag?.p)homeStop()});
addEventListener('blur',()=>homeStop());document.addEventListener('visibilitychange',()=>homeStop());
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.home .app'))e.preventDefault()});
// Letting go of a dragged app isn't a tap. A real tap always opens what's under it, and a tap on the background is the same as Done
document.addEventListener('click',e=>{if(Date.now()-homeUp<150){e.stopPropagation();e.preventDefault()}else if(homeEd&&e.target.closest?.('.hs')&&!e.target.closest('button')){homeEd=0;draw()}},true);
// The phone would scroll the page instead of moving the app. Only the home screen listens for this, so apps scroll as fast as before
const homeBind = h => h.addEventListener('touchmove',e=>{if(homeHeld()&&e.cancelable)e.preventDefault()},{passive:false});
