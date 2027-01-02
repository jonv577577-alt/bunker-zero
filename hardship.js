'use strict';
// 012: deliberate survival economy and tactical opponents. Optional save extension.
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression');
 const regions=P.rids,integer=n=>Number.isSafeInteger(n)&&n>=0;
 const fresh=()=>({version:1,field:0,depleted:{north:{},ash:{},rift:{}},relay:{north:0,ash:0,rift:0},death:0});
 function valid(h){
  return !!h&&h.version===1&&Number.isFinite(h.field)&&h.field>=0&&h.field<=1e9&&integer(h.death)&&(!h.relay||regions.every(r=>integer(h.relay[r])))&&h.depleted&&regions.every(r=>{
   const a=h.depleted[r];return a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length<=300&&Object.entries(a).every(([k,v])=>/^(chest|fiber|parts|data|ammo):\d+,\d+$/.test(k)&&Number.isFinite(v)&&v>=0&&v<=1e9+1000)
  })
 }
 const get=s=>valid(s?.hardship)?s.hardship:fresh();
 const key=q=>(q.nodeType||q.type)+':'+Math.round(q.x*1000)+','+Math.round(q.y*1000);
 const risk=w=>P.regions[w.region]?.risk||1;
 // Fixed sites are not re-created by extracting one cheap item. Successful field activity advances recovery.
 function prepare(w,s){
  const saved=get(s),h={field:saved.field,origin:saved.field,risk:risk(w),harvested:{},prior:saved.depleted[w.region]||{},repeatContract:P.get(s).contracts[w.region]>0,repeatRelay:(saved.relay?.[w.region]||0)>0,relayClaim:false};
  w.hard=h;if(w.relay)w.relay.required=12+(h.risk-1)*2;
  for(const q of w.items){
   if(q.type!=='chest'||q.tier===3)continue;q.hardKey=key(q);
   if(h.prior[q.hardKey]>h.field){q.depleted=true;continue}
   // Field chest economics: modest common loot, rare caches remain valuable.
   q.metal=Math.max(1,Math.floor(q.metal*(q.tier===0?.58:q.tier===1?.67:.78)));
   q.food=Math.max(1,Math.floor(q.food*.65));q.scrap=Math.max(1,Math.floor(q.scrap*.65));
  }
  w.items=w.items.filter(q=>!q.depleted);
  for(const q of w.nodes){
   q.hardKey=key(q);if(h.prior[q.hardKey]>h.field){q.depleted=true;q.gathered=true;continue}
   if(q.nodeType==='fiber'||q.nodeType==='parts')q.amount=Math.max(1,Math.floor(q.amount*.65));
   if(q.nodeType==='ammo')q.amount=Math.max(4,Math.floor(q.amount*.8));
  }
  for(let i=0;i<w.enemies.length;i++)decorate(w,w.enemies[i],i);
  return h
 }
 function decorate(w,e,index=0){
  if(!w.hard||e.tactics)return e;
  const near=BZ.dist(e,BZ.home)<10,level=w.hard.risk;
  const kind=e.variant||(near?'raider':index%7===0?'shooter':index%4===0?'runner':index%3===0?'guard':'raider');
  e.variant=kind;
  const bonus=near?0:level+(kind==='guard'?1:0);
  e.hp=e.max=Math.max(2,(e.max||3)+bonus);
  e.tactics={alert:0,last:null,side:index%2?1:-1,home:{x:e.x,y:e.y},fx:0,fy:1,plates:kind==='guard'?(level>=3?3:2):0,initial:kind==='guard'?(level>=3?3:2):0};
  return e
 }
 function mark(w,q){
  if(!w.hard||!q.hardKey)return;
  const d=BZ.dist(q,BZ.home),delay=d<13?210:d<27?145:95;
  w.hard.harvested[q.hardKey]=Math.min(1e9+1000,w.hard.field+delay+(q.tier||0)*30);
 }
 function advance(w,p,dt,activity){
  if(!w.hard||BZ.atHome(p)||!activity)return;
  w.hard.field=Math.min(1e9,w.hard.field+Math.min(dt,.1));
 }
 function secure(s,w){
  if(!w.hard)return s;
  const old=get(s),h=w.hard,next={...old,field:h.field,depleted:{},relay:{...(old.relay||fresh().relay)}};
  if(h.relayClaim)next.relay[w.region]=Math.min(Number.MAX_SAFE_INTEGER,next.relay[w.region]+1);
  for(const r of regions){
   const merged={...old.depleted[r],...(r===w.region?h.harvested:{})};
   next.depleted[r]=Object.fromEntries(Object.entries(merged).filter(([,until])=>until>h.field).sort((a,b)=>b[1]-a[1]).slice(0,300))
  }
  if(!valid(next))throw Error('Invalid depletion');return {...s,hardship:next}
 }
 const pending=w=>!!w.hard&&(Object.keys(w.hard.harvested).length>0||w.hard.relayClaim);
 function loss(s){
  const v=get(s);
  return {...s,hardship:{...v,death:Math.min(Number.MAX_SAFE_INTEGER,v.death+1)}}
 }
 const costLevel=level=>[0,5,12,20,32,46,65][level]??999;
 function refill(s,g){
  const v=P.get(s),spec=P.weapons[g.id];if(!spec||g.reserve===null||g.reserve>=reserveCap(g))return {error:'Reserve ist voll'};
  if(s.metal<3||v.stock.parts<1)return {error:'Benötigt 3 Metall und 1 Bauteil im Lager'};
  const stock={...v.stock,parts:v.stock.parts-1},next={...s,metal:s.metal-3,progress:{...v,stock}},rounds=Math.min(g.id==='pistol'?18:g.id==='carbine'?24:10,reserveCap(g)-g.reserve);
  return {next,rounds}
 }
 const reserveCap=g=>Math.max(P.weapons[g.id]?.reserve||0,Math.floor((P.weapons[g.id]?.reserve||0)*2.5));
 function noise(w,p,radius){
  if(!w.hard||BZ.atHome(p))return;
  for(const e of w.enemies){
   if(e.hp<=0||!e.tactics)continue;
   if(BZ.dist(e,p)<=radius){e.tactics.alert=Math.max(e.tactics.alert,5.5);e.tactics.last={x:p.x,y:p.y}}
  }
 }
 function retreat(w,e,dt){
  const a=e.tactics;if(!a)return;
  a.alert=0;a.last=null;
  const q=a.home,d=BZ.dist(e,q);
  if(d>.8&&BZ.dist(e,BZ.home)<10){
   const angle=Math.atan2(q.y-e.y,q.x-e.x);
   for(const off of [0,.55,-.55,1.1,-1.1]){
    const x=Math.cos(angle+off),y=Math.sin(angle+off);
    if(BZ.free({x:e.x+x*.32,y:e.y+y*.32},w.walls,.24)){BZ.move(e,x*dt*1.32,y*dt*1.32,w.walls);break}
   }
  }
 }
 function hitPower(e,bullet){
  const a=e.tactics;if(!a||!a.plates||e.wind>0)return bullet.power;
  // Frontal plating is limited; shots from the side, rear or during a committed strike bypass it.
  const front=-(bullet.dx*a.fx+bullet.dy*a.fy);
  if(front<.48)return bullet.power;
  a.plates--;return Math.max(0,bullet.power-1)
 }
 function chase(w,e,p,dt,sight){
  const a=e.tactics;if(!a)return false;
  const d=BZ.dist(e,p),visible=d<Math.min(sight,7.8)&&BZ.clear(e,p,w.walls);
  a.alert=Math.max(0,a.alert-dt);
  if(visible){a.alert=Math.max(a.alert,3.6);a.last={x:p.x,y:p.y};const r=Math.max(.001,d);a.fx=(p.x-e.x)/r;a.fy=(p.y-e.y)/r}
  if(!a.last||!a.alert)return true;
  const goal=visible?p:a.last,gd=BZ.dist(e,goal);if(gd<.65)return true;
  let angle=Math.atan2(goal.y-e.y,goal.x-e.x),speed=e.variant==='runner'?3.1:e.variant==='guard'?1.37:e.variant==='shooter'?1.75:2.12;
  speed*=1+(w.hard.risk-1)*.09;
  if(e.variant==='shooter'&&visible){
   if(d<2.75){angle+=Math.PI;speed*=.85}
   else if(d<4.65)angle+=a.side*Math.PI*.46;
  }else if(e.variant==='runner'&&visible&&d>1.8&&d<5.0)angle+=a.side*.48;
  // Look for a clear step toward the goal or around nearby cover, avoid converging as one blob.
  for(const off of [0,a.side*.43,-a.side*.43,a.side*.88,-a.side*.88,a.side*1.42,-a.side*1.42]){
   const x=Math.cos(angle+off),y=Math.sin(angle+off),q={x:e.x+x*.4,y:e.y+y*.4};
   if(BZ.free(q,w.walls,.24)&&!w.enemies.some(o=>o!==e&&o.hp>0&&BZ.dist(o,q)<.49&&BZ.dist(o,e)>.28)){
    BZ.move(e,x*speed*dt,y*speed*dt,w.walls);if(!visible){a.fx=x;a.fy=y}break
   }
  }
  return true
 }
 const api={fresh,get,valid,key,prepare,decorate,mark,advance,secure,pending,loss,costLevel,refill,reserveCap,noise,retreat,hitPower,chase};
 if(typeof module!=='undefined')module.exports=api;else root.Hardship=api
})(globalThis);
