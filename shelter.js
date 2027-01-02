'use strict';
// Permanent shelter progression remains an optional field of the schema-1 save.
(function(root){
 const BZ=root.BZ||require('./core');
 const types=Object.freeze({
  generator:{name:'Generator',cost:7,draw:0,icon:0,desc:'Erzeugt 4 / 7 Strom.'},
  garden:{name:'Hydrokultur',cost:8,draw:1,icon:1,desc:'Erntet 3 / 5 Nahrung pro gesicherter Expedition.'},
  workshop:{name:'Werkstatt',cost:10,draw:1,icon:2,desc:'Recycelt 2 / 4 Metall pro gesicherter Expedition.'},
  clinic:{name:'Sanitätsraum',cost:9,draw:2,icon:3,desc:'Startpolster: 20 / 35 Schutzpunkte für neue Expeditionen.'},
  dorm:{name:'Quartier',cost:6,draw:1,icon:4,desc:'Verbessert die Moral um 7 / 14 pro gesicherter Expedition.'}
 });
 const ids=Object.keys(types), floors=['Versorgung','Tiefsektor'];
 const fresh=()=>({version:1,expanded:false,rooms:[{type:'generator',level:1},null,null,null,null,null],mission:'available',day:0,morale:70,requestDay:-1,last:null});
 const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 function valid(h){
  return !!h&&h.version===1&&typeof h.expanded==='boolean'&&Array.isArray(h.rooms)&&h.rooms.length===6
   &&h.rooms.every((r,i)=>r===null||((i<3||h.expanded)&&r&&Object.hasOwn(types,r.type)&&integer(r.level,1,2)))
   &&['available','search','complete'].includes(h.mission)&&integer(h.day,0)&&integer(h.morale,0,100)
   &&integer(h.requestDay,-1,h.day)&&(!h.last||(integer(h.last.metal,0)&&integer(h.last.food,0)&&integer(h.last.fed,0,2)&&integer(h.last.people,1,2)));
 }
 function get(s){return valid(s?.shelter)?s.shelter:fresh()}
 const people=h=>h.mission==='complete'?2:1, costFloor=14;
 const clone=h=>({...h,rooms:h.rooms.map(r=>r?{...r}:null)});
 function stats(h,integrity=100){
  let power=0,used=0,food=0,metal=0,shield=0,comfort=0;
  for(const r of h.rooms)if(r?.type==='generator')power+=r.level===1?4:7;
  power=Math.floor(power*(integrity<30?.5:integrity<60?.75:1));
  const online=h.rooms.map(r=>{
   if(!r)return false;
   if(r.type==='generator')return true;
   const draw=types[r.type].draw*r.level;
   if(used+draw>power)return false;
   used+=draw;
   if(r.type==='garden')food+=r.level===1?3:5;
   if(r.type==='workshop')metal+=r.level===1?2:4;
   if(r.type==='clinic')shield+=r.level===1?20:35;
   if(r.type==='dorm')comfort+=r.level*7;
   return true
  });
  return {power,used,online,food,metal,shield:Math.min(60,shield),comfort,people:people(h)}
 }
 // All permanent operations are pure, with exactly one transaction committed by the runtime.
 function change(s,action,slot,type){
  if(!BZ.valid(s))return {error:'Ungültiger Spielstand'};
  const h=clone(get(s)),r=h.rooms[slot];let cost=0,refund=0,notice='';
  if(['build','upgrade','remove'].includes(action)&&(!integer(slot,0,5)||(slot>=3&&!h.expanded)))return {error:'Etage noch versiegelt'};
  switch(action){
   case 'build':
    if(r||!Object.hasOwn(types,type))return {error:'Bauplatz nicht verfügbar'};
    cost=types[type].cost;h.rooms[slot]={type,level:1};notice=types[type].name+' fertig';break;
   case 'upgrade':
    if(!r||r.level>=2)return {error:'Raum bereits auf Maximalstufe'};
    cost=types[r.type].cost+4;h.rooms[slot].level=2;notice=types[r.type].name+' erweitert';break;
   case 'remove':
    if(!r)return {error:'Bauplatz ist leer'};
    refund=Math.floor(types[r.type].cost/2)+(r.level===2?Math.floor((types[r.type].cost+4)/2):0);
    h.rooms[slot]=null;notice='Raum demontiert';break;
   case 'expand':
    if(h.expanded)return {error:'Tiefsektor bereits geöffnet'};
    cost=costFloor;h.expanded=true;notice='Tiefsektor geöffnet';break;
   case 'accept':
    if(h.mission!=='available')return {error:'Auftrag bereits angenommen'};
    h.mission='search';notice='Suchauftrag angenommen';break;
   case 'request':
    if(h.mission!=='complete'||h.requestDay===h.day)return {error:'Heute keine weitere Lieferung nötig'};
    if(s.food<4)return {error:'Du benötigst 4 Nahrung im Lager'};
    h.requestDay=h.day;h.morale=Math.min(100,h.morale+20);refund=3;notice='Vorrat geliefert · Moral +20';break;
   default:return {error:'Unbekannte Aktion'}
  }
  if(s.metal<cost)return {error:'Noch '+(cost-s.metal)+' Metall nötig'};
  const next={...s,metal:s.metal-cost+refund,food:s.food-(action==='request'?4:0),shelter:h};
  if(!BZ.valid(next)||!valid(h))return {error:'Lager voll'};
  return {next,notice}
 }
 function settle(s,rescued=false){
  if(!s.shelter&&!rescued)return s;
  const h=clone(get(s));if(rescued&&h.mission==='search'){h.mission='complete';h.morale=Math.min(100,h.morale+12)}
  const a=stats(h,s.fortify?.core??100),fed=Math.min(a.people,s.food+a.food);
  // A hungry shelter produces less on the next run. No deaths or passive losses while away.
  const metal=h.morale>=40?a.metal:Math.floor(a.metal/2);
  h.morale=Math.max(0,Math.min(100,h.morale+a.comfort+(fed===a.people?4:-12)));
  h.day=Math.min(Number.MAX_SAFE_INTEGER,h.day+1);
  h.last={metal,food:a.food,fed,people:a.people};
  return {...s,metal:Math.min(Number.MAX_SAFE_INTEGER,s.metal+metal),food:Math.min(Number.MAX_SAFE_INTEGER,s.food+a.food-fed),shelter:h}
 }
 const slots=[{x:2.2,y:2.2},{x:6,y:2.2},{x:9.8,y:2.2}];
 const exit={x:2,y:7.8},stairs={x:10,y:7.8};
 const recycler={x:6,y:8.55};
 const spawn={x:2.1,y:6.25};
 function create(h,floor=0){
  return {floor,player:{...(floor?{x:10,y:6.25}:spawn),vx:0,vy:0,dir:0},clock:0,
   npcs:(floor?(h.mission==='complete'?[1]:[]):h.mission==='complete'&&!h.expanded?[0,1]:[0]).map(id=>({id,x:5+id*2.7,y:6.4,way:0,wait:2+id,dir:0,walk:false}))}
 }
 function obstacles(h,floor){return slots.filter((_,i)=>h.rooms[floor*3+i]).map(p=>({...p,r:.89})).concat([{...exit,r:.72},{...stairs,r:.72}],floor?[]:[{...recycler,r:.65}])}
 function free(p,walls){
  return p.x>.54&&p.x<11.46&&p.y>.54&&p.y<9.46&&walls.every(w=>BZ.dist(w,p)>w.r+.22)
 }
 function move(p,dx,dy,walls){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.11));
  for(let i=0;i<n;i++){
   let x=p.x+dx/n,y=p.y+dy/n;
   if(free({x,y:p.y},walls))p.x=x;
   if(free({x:p.x,y},walls))p.y=y
  }
 }
 // Acceleration/braking are time-based, not frame-rate based, and collide along axes.
 function motion(p,x,y,dt,mover,speed=3){
  const max=Math.max(1,Math.hypot(x,y)),tx=(x+y)*speed/max,ty=(y-x)*speed/max;
  const braking=!x&&!y,blend=1-Math.exp(-dt*(braking?24:12));
  p.vx=(p.vx||0)+(tx-(p.vx||0))*blend;p.vy=(p.vy||0)+(ty-(p.vy||0))*blend;
  if(braking&&Math.hypot(p.vx,p.vy)<.055)p.vx=p.vy=0;
  const ox=p.x,oy=p.y;mover(p,p.vx*dt,p.vy*dt);
  if(Math.abs(p.x-ox)<1e-7)p.vx=0;
  if(Math.abs(p.y-oy)<1e-7)p.vy=0;
  return Math.hypot(p.x-ox,p.y-oy)
 }
 function advance(a,h,x,y,dt){
  a.clock+=dt;const walls=obstacles(h,a.floor),p=a.player;
  const moved=motion(p,x,y,dt,(p,dx,dy)=>move(p,dx,dy,walls),2.65);
  if(moved>1e-4)p.dir=Math.atan2(p.vx+p.vy,p.vx-p.vy);
  const routes=[[{x:4,y:5.5},{x:3.7,y:3.8},{x:6,y:4.7},{x:5.5,y:7.2}],[{x:8.2,y:6.8},{x:8.6,y:4.4},{x:6.5,y:5.2},{x:7.4,y:7.5}]];
  for(const n of a.npcs){
   if(n.wait>0){n.wait-=dt;n.walk=false;continue}
   const target=routes[n.id][n.way%4],dx=target.x-n.x,dy=target.y-n.y,d=Math.hypot(dx,dy);
   if(d<.13){n.way++;n.wait=2.2+(n.id+n.way)%3;n.walk=false;continue}
   const stride=Math.min(d,dt*.81),ox=n.x,oy=n.y;move(n,dx/d*stride,dy/d*stride,walls);
   n.walk=BZ.dist(n,{x:ox,y:oy})>.0001;n.dir=Math.atan2(dx+dy,dx-dy);
   if(!n.walk){n.way++;n.wait=.5}
  }
 }
 function nearby(a,h){
  const candidates=[{...stairs,kind:'stairs'},{...exit,kind:a.floor?'terminal':'exit'},...slots.map((p,i)=>({...p,kind:'slot',slot:a.floor*3+i})),...a.npcs.map(n=>({...n,kind:'npc'})),...(a.floor?[]:[{...recycler,kind:'recycler'}])];
  return candidates.reduce((best,q)=>{
   const d=BZ.dist(a.player,q);return d<=1.65&&(!best||BZ.dist(a.player,best)>d)?q:best
  },null)
 }
 function prepareRescue(world,h){
  if(h.mission==='search'&&!world.rescue)world.rescue={x:12.45,y:5.55,found:false,trail:[],walk:false,dir:0};
 }
 function nearRescue(w,p){
  const r=w.rescue;return !!r&&!r.found&&BZ.dist(p,r)<1.55&&BZ.clear(p,r,w.walls)
 }
 function escort(w,p,dt){
  const r=w.rescue;if(!r?.found)return;
  const last=r.trail.at(-1)||r;
  if(BZ.dist(last,p)>.26)r.trail.push({x:p.x,y:p.y});
  // Follow the player's collision-free breadcrumbs, keeping a short separation.
  let target=r.trail[0];r.walk=false;
  while(target&&BZ.dist(r,target)<.13){r.trail.shift();target=r.trail[0]}
  if(!target||BZ.dist(r,p)<.73)return;
  const dx=target.x-r.x,dy=target.y-r.y,d=Math.hypot(dx,dy);
  const stride=Math.min(d,dt*4.85),ox=r.x,oy=r.y;
  BZ.move(r,dx/d*stride,dy/d*stride,w.walls);
  r.walk=BZ.dist(r,{x:ox,y:oy})>.00001;r.dir=Math.atan2(dx+dy,dx-dy)
 }
 const ready=(w,p)=>!!w.rescue?.found&&BZ.atHome(p)&&BZ.dist(w.rescue,p)<2.2;
 const api={types,ids,floors,costFloor,fresh,valid,get,people,stats,change,settle,slots,exit,stairs,recycler,create,obstacles,free,move,motion,advance,nearby,prepareRescue,nearRescue,escort,ready};
 if(typeof module!=='undefined')module.exports=api;else root.Shelter=api
})(globalThis);
