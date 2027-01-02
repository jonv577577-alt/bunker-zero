'use strict';
// The Nordwald outpost is persistent, even when travelling to other regions.
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression'),Shelter=()=>root.Shelter||require('./shelter');
 const types={
  wall:{name:'Stahlbarrikade',short:'W',hp:90,metal:5,parts:0,r:.49,draw:0,desc:'Massive Deckung. Stoppt Bewegung und Geschosse.'},
  door:{name:'Schleusentor',short:'T',hp:70,metal:6,parts:1,r:.49,draw:0,desc:'Öffne und schließe das Tor vor Ort. Blockiert Gegner im geschlossenen Zustand.'},
  trap:{name:'Impulsfeld',short:'I',hp:35,metal:5,parts:2,r:0,draw:1,desc:'Benötigt freien Strom. Schwächt angreifende Einheiten in Reichweite und verschleißt.'},
  lamp:{name:'Flutlicht',short:'L',hp:45,metal:3,parts:1,r:.24,draw:1,desc:'Benötigt freien Strom. Erhellt die Verteidigung bei Nacht.'}
 };
 const ids=Object.keys(types),side=9,count=side*side,step=1.12,pos=i=>({x:8+(i%side-4)*step,y:8+(Math.floor(i/side)-4)*step});
 const n=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const fresh=()=>({version:1,core:100,parts:[],wins:0,losses:0,nextRun:2,warning:65,active:false});
 function valid(f){
  return !!f&&f.version===1&&n(f.core,0,100)&&n(f.wins,0,Number.MAX_SAFE_INTEGER)&&n(f.losses,0,Number.MAX_SAFE_INTEGER)&&n(f.nextRun,0,Number.MAX_SAFE_INTEGER)&&typeof f.active==='boolean'&&(f.warning===undefined||n(f.warning,0,65))&&Array.isArray(f.parts)&&f.parts.length<=count&&new Set(f.parts.map(o=>o?.cell)).size===f.parts.length&&f.parts.every(o=>o&&n(o.cell,0,count-1)&&Object.hasOwn(types,o.type)&&n(o.hp,0,types[o.type].hp)&&typeof o.open==='boolean'&&(!o.open||o.type==='door'))
 }
 const get=s=>valid(s?.fortify)?s.fortify:fresh(),clone=f=>({...f,parts:f.parts.map(o=>({...o}))});
 const active=w=>!!w.fort?.raid;
 const locked=w=>!!w.fort&&(active(w)||w.fort.pending);
 const countNext=s=>Math.min(Number.MAX_SAFE_INTEGER,s.runs+2);
 function power(s,f=get(s)){
  const st=Shelter().stats(Shelter().get(s),f.core);
  let left=Math.max(0,st.power-st.used);
  const online=[];
  for(const o of f.parts.slice().sort((a,b)=>a.cell-b.cell)){
   const draw=types[o.type].draw;if(o.hp>0&&draw&&left>=draw){left-=draw;online.push(o.cell)}
  }
  return {online,left,available:Math.max(0,st.power-st.used)}
 }
 function sync(w,s,state=get(s)){
  if(w.region!=='north')return;
  const f=w.fort||(w.fort={baseWalls:w.walls.filter(o=>!o.fortPart),raid:null});
  f.state=clone(state);
  const online=power(s,f.state).online;
  f.objects=f.state.parts.map(o=>({...o,...pos(o.cell),kind:'fort',fortPart:true,r:types[o.type].r, powered:online.includes(o.cell),h:1}));
  // Broken, open and non-solid modules are visible but don't obstruct movement.
  w.walls=f.baseWalls.concat(f.objects.filter(o=>o.hp>0&&o.r>0&&!o.open));w.walls.extent=w.size;BZ.index(w.walls)
 }
 function placeError(w,f,cell,type,p,checkRoute=true){
  if(!n(cell,0,count-1)||!Object.hasOwn(types,type))return 'Ungültiger Bauplatz';
  if(f.parts.some(o=>o.cell===cell))return 'Platz belegt';
  const q=pos(cell),r=types[type].r;
  if(BZ.dist(q,BZ.home)<2.36)return 'Eingang freihalten';
  if(!BZ.free(q,w.fort.baseWalls,Math.max(.31,r)+.12))return 'Gelände blockiert';
  const sites=[...(w.fort.sites||[]),...(w.items||[]),...(w.nodes||[]),...(w.contract?.steps||[]),...(w.life?.camps||[]),...(w.rescue?[w.rescue]:[])];
  if(sites.some(o=>BZ.dist(q,o)<1.13))return 'Vorrats- oder Auftragsstelle freihalten';
  if(BZ.dist(q,p)<Math.max(.75,r+.25)||(w.enemies||[]).some(e=>e.hp>0&&BZ.dist(q,e)<.75)||(w.life?.npcs||[]).some(e=>BZ.dist(q,e)<.75))return 'Position besetzt';
  if(r&&checkRoute){
   // Check the walkable grid; permanent walls must not seal the base or the tutorial's eastern exit.
   const coll=w.fort.baseWalls.concat(f.parts.filter(o=>o.hp>0&&!o.open&&types[o.type].r).map(o=>({...pos(o.cell),r:types[o.type].r})),[{...q,r}]);
   coll.extent=w.size;BZ.index(coll);
   if(!escapeRoute(coll))return 'Fluchtweg freihalten';
  }
  return ''
 }
 function escapeRoute(walls){
  const q=[[16,16]],seen=new Set(['16,16']);let east=false;const exits=new Set();
  for(let i=0;i<q.length;i++){
   const [x,y]=q[i];
   if(x===30||x===4||y===30||y===4){if(x===30)east=true;exits.add(x===30?'E':x===4?'W':y===30?'S':'N')}
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const a=x+dx,b=y+dy,key=a+','+b;
    if(a<4||b<4||a>30||b>30||seen.has(key)||!BZ.free({x:a/2,y:b/2},walls,.28))continue;
    seen.add(key);q.push([a,b])
   }
   if(east&&exits.size>=2)return true
  }
  return false
 }
 function prepare(w,s,sites=[]){
  if(w.region!=='north')return;
  sync(w,s);w.fort.warning=get(s).warning??65;w.fort.sites=[...sites,...w.items,...w.nodes,...w.contract.steps,...(w.life?.camps||[]),...(w.rescue?[w.rescue]:[])].map(o=>({x:o.x,y:o.y}));
  // The tutorial's first cache and relay geometry are fixed across expeditions, including depleted sites.
  w.fort.sites.push({x:10.7,y:7.1},{x:15.35,y:6.14},{x:12.45,y:5.55});
 }
 const repairCost=o=>Math.max(1,Math.ceil((types[o.type].hp-o.hp)/18));
 function change(s,w,p,action,cell,type){
  if(w.region!=='north'||!w.fort||locked(w)||get(s).active)return {error:'Während eines Angriffs ist kein Umbau möglich'};
  const f=clone(get(s)),o=f.parts.find(v=>v.cell===cell),stock={...P.get(s).stock};let metal=0,parts=0,msg='';
  if(action==='toggle'){
   if(!o||o.type!=='door'||o.hp<=0||BZ.dist(p,pos(cell))>1.65)return {error:'Intaktes Tor in Reichweite nötig'};
   if(o.open&&(BZ.dist(p,pos(cell))<.8||w.enemies.some(e=>e.hp>0&&BZ.dist(e,pos(cell))<.8)))return {error:'Torbereich besetzt'};
   if(o.open){const c=clone(f);c.parts=c.parts.filter(a=>a.cell!==cell);const err=placeError(w,c,cell,'door',p);if(err)return {error:err}}
   o.open=!o.open;msg=o.open?'Tor geöffnet':'Tor geschlossen'
  }else{
   if(!BZ.atHome(p))return {error:'Baukonsole nur am Bunkereingang'};
   if(action==='build'){
    const error=placeError(w,f,cell,type,p);if(error)return {error};
    metal=types[type].metal;parts=types[type].parts;f.parts.push({cell,type,hp:types[type].hp,open:false});msg=types[type].name+' errichtet'
   }else if(action==='repair'){
    if(!o||o.hp===types[o.type].hp)return {error:'Keine Reparatur nötig'};
    if(!o.hp){const c=clone(f);c.parts=c.parts.filter(a=>a.cell!==cell);const err=placeError(w,c,cell,o.type,p);if(err)return {error:err}}
    metal=repairCost(o);o.hp=types[o.type].hp;msg='Bauteil repariert'
   }else if(action==='remove'){
    if(!o)return {error:'Kein Bauteil'};
    f.parts=f.parts.filter(v=>v.cell!==cell);metal=-Math.floor(types[o.type].metal*o.hp/types[o.type].hp*.5);msg='Bauteil demontiert'
   }else if(action==='repairCore'){
    if(f.core>=100)return {error:'Bunker intakt'};metal=Math.ceil(Math.min(25,100-f.core)/8);f.core=Math.min(100,f.core+25);msg='Bunkerstruktur repariert'
   }else return {error:'Unbekannte Bauaktion'}
  }
  if(s.metal<metal||stock.parts<parts)return {error:'Benötigt '+metal+' Metall · '+parts+' Bauteile'};
  stock.parts-=parts;
  const next={...s,metal:s.metal-metal,progress:{...P.get(s),stock},fortify:f};
  return BZ.valid(next)&&valid(f)?{next,msg}:{error:'Lager voll / ungültige Änderung'}
 }
 function available(s,w,p){const f=get(s);return w.region==='north'&&!!w.fort&&!locked(w)&&!f.active&&f.core>0&&s.runs>=f.nextRun&&BZ.atHome(p)}
 function start(s,w,p){
  if(!available(s,w,p))return {error:'Keine Angriffswarnung verfügbar'};
  const f=clone(get(s));f.active=true;f.nextRun=countNext(s);f.warning=65;
  return {next:{...s,fortify:f}}
 }
 function warning(w,s,dt){
  if(w.region!=='north'||!w.fort||locked(w)||get(s).active||s.runs<get(s).nextRun||get(s).core<=0)return null;
  const old=w.fort.warning??get(s).warning??65;
  w.fort.warning=Math.max(0,old-dt);
  const seconds=Math.ceil(w.fort.warning);
  return {seconds,save:seconds===0?(get(s).warning??65)!==0:Math.floor(seconds/5)<Math.floor((get(s).warning??65)/5)}
 }
 function begin(w,s){
  sync(w,s);w.fort.raid={phase:'warning',wave:0,left:12,total:0,clock:0,serial:0,damage:0};
 }
 function spawn(w,raid){
  raid.wave++;raid.phase='fight';raid.left=60;
  const count=raid.wave===1?4:6,base=raid.wave*.78;
  for(let i=0;i<count;i++){
   let q;
   for(let j=0;j<75;j++){
    const a=base+i*Math.PI*2/count+j*.33,r=5.8+(j%5)*.72;
    const c={x:8+Math.cos(a)*r,y:8+Math.sin(a)*r};
    if(BZ.free(c,w.walls,.34)&&w.enemies.every(e=>e.hp<=0||BZ.dist(c,e)>.74)){q=c;break}
   }
   if(!q){
    // Fixed terrain always has several exits. Search more widely if all close cells are occupied.
    for(let j=0;j<1000;j++){const a=j*2.399,r=6+Math.sqrt(j)*.24,c={x:8+Math.cos(a)*r,y:8+Math.sin(a)*r};if(BZ.free(c,w.walls,.34)&&w.enemies.every(e=>e.hp<=0||BZ.dist(c,e)>.8)){q=c;break}}
   }
   if(!q)continue;
   const variant=i%4===3?'guard':i%2?'runner':'raider',max=variant==='guard'?5:variant==='runner'?3:4;
   w.enemies.push({...q,raid:true,raidId:++raid.serial,variant,hp:max,max,wind:0,cool:0,face:0,stagger:0});
   raid.total++
  }
 }
 const nearestDoor=(w,p)=>w.fort?.state.parts.filter(o=>o.type==='door'&&o.hp>0&&BZ.dist(pos(o.cell),p)<1.65).sort((a,b)=>BZ.dist(pos(a.cell),p)-BZ.dist(pos(b.cell),p))[0];
 function hitPart(w,s,o,amount){
  const item=w.fort.state.parts.find(v=>v.cell===o.cell);if(!item)return;
  if(w.fort.raid)w.fort.raid.damage++;
  item.hp=Math.max(0,item.hp-amount);sync(w,s,w.fort.state)
 }
 function steer(w,e,goal,dt){
  const a=Math.atan2(goal.y-e.y,goal.x-e.x),speed=e.variant==='runner'?2.75:e.variant==='guard'?1.45:2;
  const side=e.raidId%2?1:-1;
  for(const off of [0,.45*side,-.45*side,.9*side,-.9*side,1.4*side,-1.4*side,2*side]){
   const x=Math.cos(a+off),y=Math.sin(a+off),q={x:e.x+x*.34,y:e.y+y*.34};
   if(BZ.free(q,w.walls,.24)&&w.enemies.every(o=>o===e||!o.raid||o.hp<=0||BZ.dist(o,q)>.47)){
    BZ.move(e,x*speed*dt,y*speed*dt,w.walls);e.face=Math.atan2(x+y,x-y);return
   }
  }
 }
 // Resolve each committed wind-up against the current position / cover, not merely its old target.
 function advance(w,s,p,loot,dt,sound){
  const f=w.fort,r=f?.raid;if(!r)return null;
  r.clock+=dt;r.left-=dt;
  if(r.phase==='warning'||r.phase==='between'){
   if(r.left<=0){spawn(w,r);sound('warn');return {notice:'Angriffswelle '+r.wave+'/2'}}
   return null
  }
  if(r.phase==='done')return {done:r.success};
  for(const e of w.enemies.filter(e=>e.raid&&e.hp>0)){
   e.flash=Math.max(0,(e.flash||0)-dt);e.cool=Math.max(0,e.cool-dt);e.stagger=Math.max(0,(e.stagger||0)-dt);
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);if(e.wind)continue;
    e.cool=e.attack==='core'?1.75:e.variant==='guard'?.85:.68;
    if(e.attack==='player'&&BZ.dist(e,p)<1.22&&BZ.clear(e,p,w.walls)){
     const damage=e.variant==='guard'?26:16,result=(root.Inventory||require('./inventory')).damage(p,loot,damage);if(result.hurt>0)p.stagger=.24;sound('hurt')
    }else if(e.attack==='core'&&BZ.dist(e,BZ.home)<1.38){
     f.state.core=Math.max(0,f.state.core-(e.variant==='guard'?8:5));r.damage++;sync(w,s,f.state);sound('wall')
    }else if(typeof e.attack==='number'){
     const o=f.objects.find(v=>v.cell===e.attack&&v.hp>0&&!v.open);
     if(o&&BZ.dist(o,e)<1.35){hitPart(w,s,o,e.variant==='guard'?20:12);r.damage++;sound('wall')}
    }
    e.attack=null;continue
   }
   if(e.stagger)continue;
   const pd=BZ.dist(p,e),hd=BZ.dist(e,BZ.home),see=pd<3.4&&BZ.clear(e,p,w.walls)&&p.hp>0;
   const goal=see?p:BZ.home;
   // Attack blocking walls instead of walking through them. Doors and blocks have real collision/HP.
   const block=f.objects.filter(o=>o.hp>0&&!o.open&&o.r>0&&BZ.dist(o,e)<1.25&&BZ.dist(o,goal)<BZ.dist(e,goal)+.4).sort((a,b)=>BZ.dist(e,a)-BZ.dist(e,b))[0];
   const target=see&&pd<1.03?'player':hd<1.13?'core':block?block.cell:null;
   if(target!==null&&!e.cool){
    e.attack=target;e.wind=e.variant==='guard'?.61:.40;sound('warn');continue
   }
   if(target===null)steer(w,e,goal,dt)
  }
  // Pulses have finite durability and require real surplus from the shelter grid.
  for(const o of f.objects.filter(o=>o.type==='trap'&&o.hp>0&&o.powered)){
   if(r.clock<(r.pulse?.[o.cell]||0))continue;
   const enemy=w.enemies.find(e=>e.raid&&e.hp>0&&BZ.dist(e,o)<1.25&&BZ.clear(e,o,w.walls));
   if(enemy){r.pulse??={};r.pulse[o.cell]=r.clock+1.5;enemy.hp=Math.max(0,enemy.hp-2);enemy.stagger=.35;enemy.flash=.2;hitPart(w,s,o,5);sound('hit')}
  }
  if(f.state.core<=0||p.hp<=0||r.left<=0){r.phase='done';r.success=false;return {done:false}}
  if(!w.enemies.some(e=>e.raid&&e.hp>0)){
   if(r.wave===2){r.phase='done';r.success=true;return {done:true}}
   r.phase='between';r.left=8;return {notice:'Erste Welle abgewehrt · 8 s bis Verstärkung'}
  }
  return null
 }
 function toggleDuringRaid(w,s,p,cell){
  const o=w.fort.state.parts.find(a=>a.cell===cell);if(!o||o.type!=='door'||o.hp<=0||BZ.dist(p,pos(cell))>=1.65)return false;
  if(o.open&&(BZ.dist(p,pos(cell))<.8||w.enemies.some(e=>e.hp>0&&BZ.dist(e,pos(cell))<.8)))return false;
  o.open=!o.open;sync(w,s,w.fort.state);return true
 }
 function finish(s,w,success){
  const f=clone(w.fort.state);f.active=false;
  f[success?'wins':'losses']=Math.min(Number.MAX_SAFE_INTEGER,f[success?'wins':'losses']+1);
  if(!success)f.core=Math.max(0,f.core-12);
  const reward=success?(f.wins===1?16:8):0;
  return {...s,metal:Math.min(Number.MAX_SAFE_INTEGER,s.metal+reward),fortify:f}
 }
 function interrupted(s){
  if(!get(s).active)return s;
  const f=clone(get(s));f.active=false;f.losses=Math.min(Number.MAX_SAFE_INTEGER,f.losses+1);f.core=Math.max(0,f.core-24);
  for(const o of f.parts)o.hp=Math.max(0,o.hp-15);
  return {...s,fortify:f}
 }
 function movePlayer(p,dx,dy,w){
  const nearby=w.enemies.filter(e=>e.hp>0&&(!w.fort?.raid||e.raid)&&(!BZ.atHome(p)||w.fort?.raid)&&BZ.dist(e,p)<2+Math.hypot(dx,dy));
  if(!nearby.length){BZ.move(p,dx,dy,w.walls);return}
  const free=q=>BZ.free(q,w.walls)&&nearby.every(e=>BZ.dist(q,e)>=.52||BZ.dist(q,e)>BZ.dist(p,e)+1e-7);
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.10));
  for(let i=0;i<steps;i++){
   const x=p.x+dx/steps,y=p.y+dy/steps;
   if(free({x,y:p.y}))p.x=x;
   if(free({x:p.x,y}))p.y=y
  }
 }
 const api={snapshot:clone,movePlayer,types,ids,side,count,pos,fresh,valid,get,power,sync,prepare,placeError,escapeRoute,change,repairCost,available,start,warning,begin,advance,finish,interrupted,toggleDuringRaid,nearestDoor,active,locked};
 if(typeof module!=='undefined')module.exports=api;else root.Fortify=api
})(globalThis);
