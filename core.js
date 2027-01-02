(function(root){
'use strict';
const fresh=()=>({schema:1,metal:0,food:0,level:1,runs:0});
const count=n=>Number.isSafeInteger(n)&&n>=0;
const valid=s=>!!s&&s.schema===1&&['metal','food','level','runs'].every(k=>count(s[k]))&&s.level>=1;
function load(store){
  for(const k of ['bz.save','bz.backup'])try{const s=JSON.parse(store.getItem(k));if(valid(s))return s}catch{}
  return fresh()
}
function save(store,s){
  if(!valid(s))throw Error('Invalid save');
  const old=store.getItem('bz.save');
  let prev;try{prev=JSON.parse(old)}catch{}
  if(valid(prev))store.setItem('bz.backup',old);
  store.setItem('bz.save',JSON.stringify(s))
}
function extract(s,loot){
  if(!valid(s)||!loot||!['metal','food'].every(k=>count(loot[k])))throw Error('Invalid loot');
  const next={...s,metal:s.metal+loot.metal,food:s.food+loot.food,runs:s.runs+1};
  if(!valid(next))throw Error('Overflow');
  return next
}
function upgrade(s){
  if(!valid(s))throw Error('Invalid save');
  const cost=s.level*5;
  return s.metal>=cost?{...s,metal:s.metal-cost,level:s.level+1}:s
}
const home={x:8,y:8},N=34,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const atHome=p=>dist(p,home)<2.3;
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
// The large regions use a static spatial index. Legacy arrays still work unchanged.
function index(walls){
 const cells=new Map(),cell=4;
 let radius=0;
 for(const w of walls){const key=Math.floor(w.x/cell)+','+Math.floor(w.y/cell);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(w);radius=Math.max(radius,w.r)}
 walls.spatial={cells,cell,radius,length:walls.length};return walls
}
function near(walls,x0,y0,x1,y1,pad=0){
 const idx=walls.spatial;if(!idx||idx.length!==walls.length)return walls;
 const {cell,cells,radius}=idx,r=radius+pad,found=[];
 for(let x=Math.floor((x0-r)/cell);x<=Math.floor((x1+r)/cell);x++)for(let y=Math.floor((y0-r)/cell);y<=Math.floor((y1+r)/cell);y++){
  const list=cells.get(x+','+y);if(list)found.push(...list)
 }
 return found
}
function free(p,walls,r=.23){
  const size=walls.extent||N;
  return p.x>=.5&&p.y>=.5&&p.x<=size-.5&&p.y<=size-.5&&near(walls,p.x,p.y,p.x,p.y,r).every(w=>(p.x-w.x)**2+(p.y-w.y)**2>=(w.r+r)**2)
}
function move(p,dx,dy,walls){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));
  for(let i=0;i<steps;i++){
    const x=p.x+dx/steps,y=p.y+dy/steps;
    if(free({x,y:p.y},walls))p.x=x;
    if(free({x:p.x,y},walls))p.y=y
  }
}
function clear(a,b,walls,pad=0){
  const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
  return near(walls,Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y),pad).every(w=>{
    const t=Math.min(1,Math.max(0,((w.x-a.x)*dx+(w.y-a.y)*dy)/len));
    return (a.x+t*dx-w.x)**2+(a.y+t*dy-w.y)**2>(w.r+pad)**2
  })
}
function target(a,enemies,walls,range=6){
  let best=null,d=range;
  for(const e of enemies)if(e.hp>0&&dist(a,e)<d&&clear(a,e,walls)){d=dist(a,e);best=e}
  return best
}
function world(seed){
  const random=rng(seed),walls=[{x:6.15,y:6.15,r:1.22,kind:'bunker'}],
    items=[{x:10.7,y:7.1,type:'chest',tier:0}],
    enemies=[{x:15.5,y:7,hp:3,max:3}];
  function place(allow){
    for(let n=0;n<500;n++){
      const p={x:1+random()*(N-2),y:1+random()*(N-2)};
      if(allow(p))return p
    }
  }
  for(let i=0;i<144;i++){
    const kind=i%5===0?'ruin':i%3===0?'rock':'tree',r=kind==='tree'?.36:.59;
    const p=place(p=>dist(p,home)>3.5&&free(p,walls,r+1.08)&&!(p.x>8&&p.x<17.35&&p.y>4.6&&p.y<8.9)&&items.every(q=>dist(q,p)>1.45)&&dist(p,enemies[0])>1.6);
    if(p)walls.push({...p,kind,r,h:.82+random()*.55})
  }
  for(const tier of [2,2,1,1,1,0,0]){
    const p=place(p=>dist(p,home)>6+tier*3&&free(p,walls,.68)&&items.every(q=>dist(p,q)>5)&&dist(p,{x:15.35,y:6.14})>4);
    if(p)items.push({...p,type:'chest',tier})
  }
  for(let i=0;i<19;i++){
    const max=i%4?3:5;
    const p=place(p=>dist(p,home)>9&&dist(p,{x:15.35,y:6.14})>5&&free(p,walls,.5)&&enemies.every(e=>dist(p,e)>2.6)&&items.every(e=>dist(p,e)>.9));
    if(p)enemies.push({...p,hp:max,max})
  }
  return {walls,items,enemies}
}
// Single isolated obstacles have wide gaps. Follow the nearer tangent around cover.
function pursue(e,p,walls,step){
  const dx=p.x-e.x,dy=p.y-e.y,d=dist(p,e);
  if(d<=.65||d>=7.5)return;
  const dir=Math.atan2(dy,dx);
  for(const offset of [0,.48,-.48,.96,-.96,1.45,-1.45,1.85,-1.85]){
    const a=dir+offset,ux=Math.cos(a),uy=Math.sin(a);
    if(free({x:e.x+ux*step,y:e.y+uy*step},walls)&&free({x:e.x+ux*.32,y:e.y+uy*.32},walls)){
      move(e,ux*step,uy*step,walls);break
    }
  }
}
const armor=level=>Math.min(60,(level-1)*10);
const api={fresh,valid,load,save,extract,upgrade,home,N,dist,atHome,rng,index,near,free,move,clear,target,world,pursue,armor};
if(typeof module!=='undefined')module.exports=api;else root.BZ=api
})(globalThis);
