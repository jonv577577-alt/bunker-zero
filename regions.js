'use strict';
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression'),Landscape=root.Landscape||require('./landscape');
const inventory=()=>root.Inventory||(typeof require==='function'?require('./inventory'):null);
const hardship=()=>root.Hardship||(typeof require==='function'?require('./hardship'):null);
 const nodeInfo={fiber:{label:'Faserpflanze',color:'#83dfa3',sprite:0,time:1.1},parts:{label:'Schrottlager',color:'#ffbd71',sprite:1,time:1.3},data:{label:'Datenterminal',color:'#7adfff',sprite:2,time:1.8},ammo:{label:'Energievorrat',color:'#deb5ff',sprite:3,time:1.2}};
 const d=BZ.dist;
 function create(seed,region='north'){
  if(!Object.hasOwn(P.regions,region))region='north';
  const def=P.regions[region],terrainSeed=region==='north'?47:region==='ash'?83:113,runRandom=BZ.rng(seed*117+terrainSeed*337),w=BZ.world(terrainSeed),random=BZ.rng((terrainSeed*93+def.size*101)>>>0),size=def.size;
  w.size=size;w.region=region;w.walls.extent=size;w.nodes=[];w.visited=new Set();w.rally={...BZ.home};
  const contract=w.contract={name:def.mission,steps:[],index:0,tracked:region!=='north',done:false,banked:false};
  // Place mission sites in guaranteed clear areas. Keep the existing tutorial corridor untouched.
  function openPoint(x,y,min=.5){
   for(let i=0;i<100;i++){
    const a=i*2.399,r=i===0?0:Math.sqrt(i)*.45,p={x:Math.max(1,Math.min(size-1,x+Math.cos(a)*r)),y:Math.max(1,Math.min(size-1,y+Math.sin(a)*r))};
    if(BZ.free(p,w.walls,min)&&w.items.every(q=>d(q,p)>1.65)&&w.nodes.every(q=>d(q,p)>1.8)&&contract.steps.every(q=>d(q,p)>3))return p
   }
   return null
  }
  for(const spec of def.steps){
   const p=openPoint(spec.x,spec.y,1);
   if(!p)throw Error('No safe contract site');
   contract.steps.push({...spec,...p,nodeType:'contract',done:false});
  }
  // Old first chest/relay stay intact; more space beyond the original 34x34 boundary.
  const obstacleCount=Math.floor((size*size-34*34)*.126);
  for(let i=0;i<obstacleCount;i++){
   for(let tries=0;tries<42;tries++){
    const q={x:1+random()*(size-2),y:1+random()*(size-2)};
    if(q.x<33.7&&q.y<33.7)continue;
    const k=random(),kind=region==='north'?(k<.63?'tree':k<.86?'rock':'ruin'):region==='ash'?(k<.34?'tank':k<.64?'pipe':k<.9?'ruin':'rock'):(k<.53?'rock':k<.74?'crystal':'ruin');
    const r=kind==='tree'?.36:kind==='tank'?.95:kind==='pipe'?.82:kind==='crystal'?.54:.59;
    if(!BZ.free(q,w.walls,r+.66)||contract.steps.some(p=>d(p,q)<3.15))continue;
    w.walls.push({...q,kind,r,h:.8+random()*.65});break
   }
  }
  if(region!=='north')for(const q of w.walls)if(q.kind==='tree')q.kind=region==='ash'?'pipe':'crystal';
  // Near-home resources provide a reliable start to research without combat.
  for(const [type,x,y,amount] of [['fiber',9.4,11.3,3],['parts',11.9,8.5,2],['data',19.1,6.7,1]]){
   const p=openPoint(x,y,.44);if(p)w.nodes.push({...p,nodeType:type,amount,gathered:false});
  }
  const distribution=region==='north'?['fiber','fiber','fiber','parts','data','ammo']:region==='ash'?['parts','parts','parts','data','fiber','ammo']:['data','data','parts','parts','fiber','ammo'];
  for(let i=0;i<Math.floor(size*1.05);i++){
   const type=distribution[i%distribution.length];
   for(let tries=0;tries<32;tries++){
    const x=2+random()*(size-4),y=2+random()*(size-4),p={x,y};
    if(d(p,BZ.home)<5.5||!BZ.free(p,w.walls,.48)||w.nodes.some(q=>d(p,q)<3.35)||contract.steps.some(q=>d(p,q)<2)||w.items.some(q=>d(p,q)<1.9))continue;
    w.nodes.push({...p,nodeType:type,amount:type==='data'?1+(runRandom()<.3?1:0):type==='ammo'?5+Math.floor(runRandom()*6):2+Math.floor(runRandom()*4),gathered:false});break
   }
  }
  const extra=Math.floor((size*size-34*34)*.011);
  for(let i=0;i<extra;i++){
   for(let tries=0;tries<42;tries++){
    const p={x:2+runRandom()*(size-4),y:2+runRandom()*(size-4)};
    if(p.x<33&&p.y<33||!BZ.free(p,w.walls,.38)||w.enemies.some(e=>d(e,p)<3.3)||contract.steps.some(q=>d(p,q)<4))continue;
    const kind=i%5===0?'shooter':i%4===0?'runner':'guard',max=kind==='shooter'?def.risk+3:kind==='runner'?2+def.risk:def.risk+4;
    w.enemies.push({...p,variant:kind,max,hp:max});break
   }
  }
  Landscape.apply(w);BZ.index(w.walls);reveal(w,BZ.home,0);return w
 }
 function reveal(w,p,bonus,multiplier=1){
  if(!w.visited)return;
  const radius=(bonus?12:8)*multiplier,cell=4;
  for(let x=Math.floor((p.x-radius)/cell);x<=Math.floor((p.x+radius)/cell);x++)for(let y=Math.floor((p.y-radius)/cell);y<=Math.floor((p.y+radius)/cell);y++)
   if(x>=0&&y>=0&&x*cell<w.size&&y*cell<w.size&&d(p,{x:x*cell+2,y:y*cell+2})<radius+2)w.visited.add(x+','+y)
 }
 function visible(w,p){return w.visited?.has(Math.floor(p.x/4)+','+Math.floor(p.y/4))}
 function marker(w){return !w.contract?.done?w.contract?.steps[w.contract.index]:null}
 function nearest(w,p){
  const step=marker(w),list=[...(w.nodes||[]).filter(n=>!n.gathered),...(step?[step]:[])];
  return list.reduce((best,n)=>{
   const distance=d(p,n);return distance<=1.55&&BZ.clear(p,n,w.walls)&&(!best||distance<d(p,best))?n:best
  },null)
 }
 function label(n){return n.nodeType==='contract'?n.name:nodeInfo[n.nodeType].label}
 function begin(w,p,n,loot,progress){
  if(!n||nearest(w,p)!==n)return {error:'Zu weit entfernt'};
  if(w.work?.node===n)return {error:'Vorgang läuft'};
  if(n.cost&&!Object.entries(n.cost).every(([k,v])=>(loot[k]||0)>=v))return {error:'Benötigt im Rucksack: '+P.costText(n.cost)};
  w.work={node:n,elapsed:0,duration:(n.work||nodeInfo[n.nodeType].time*(P.hasTech(progress,'salvage')?.65:1))*(w.hard?1.35:1)};
  return {started:true}
 }
 function advance(w,p,loot,dt,guns){
  const a=w.work;if(!a)return null;
  if(d(p,a.node)>1.75||!BZ.clear(p,a.node,w.walls)){w.work=null;return {message:'Vorgang abgebrochen'}}
  a.elapsed+=dt;if(a.elapsed+1e-8<a.duration)return null;
  w.work=null;const n=a.node;
  if(n.nodeType==='contract'){
   // Deduct only once, upon completion; losing position never consumes supplies.
   if(n.cost&&!Object.entries(n.cost).every(([k,v])=>(loot[k]||0)>=v))return {message:'Rohstoffe fehlen'};
   const reward=Object.fromEntries(Object.entries(P.regions[w.region].reward).map(([k,v])=>[k,w.hard?.repeatContract?Math.max(1,Math.floor(v*.55)):v]));
   if(w.contract.index===w.contract.steps.length-1&&w.inventory&&!inventory().canAdd(loot,reward,w.inventory,n.cost||{}))return {message:'Rucksack voll · Platz für Auftragsbelohnung schaffen'};
   for(const [k,v] of Object.entries(n.cost||{}))loot[k]-=v;
   n.done=true;w.contract.index++;
   if(w.contract.index===w.contract.steps.length){
    w.contract.done=true;for(const [k,v] of Object.entries(P.regions[w.region].reward))loot[k]=(loot[k]||0)+(w.hard?.repeatContract?Math.max(1,Math.floor(v*.55)):v);
    return {message:'Auftrag abgeschlossen · Belohnung zum Bunker bringen',complete:true}
   }
   return {message:n.name+' erledigt · Nächster Standort markiert',complete:true}
  }
  if(n.nodeType!=='ammo'&&w.inventory&&!inventory().canAdd(loot,{[n.nodeType]:n.amount},w.inventory))return {message:'Rucksack voll · Vorräte verwerfen oder sichern'};
  if(n.nodeType==='ammo'&&w.inventory&&Object.values(guns||{}).every(g=>!Number.isFinite(g.reserve)||g.reserve>=hardship().reserveCap(g))&&!inventory().canAdd(loot,{parts:1},w.inventory))return {message:'Rucksack und Munitionsreserve voll'};
  n.gathered=true;if(w.hard)hardship().mark(w,n);
  if(n.nodeType==='ammo'){
   let count=0;for(const g of Object.values(guns||{}))if(Number.isFinite(g.reserve)){const n0=g.reserve;g.reserve=w.hard?Math.min(hardship().reserveCap(g),g.reserve+n.amount):g.reserve+n.amount;if(g.reserve>n0)count++}
   if(!count){loot.parts=(loot.parts||0)+1;return {message:'Energievorrat zerlegt · +1 Bauteil',complete:true}}
   return {message:'+'+n.amount+' Reservemunition je Waffe (bis Kapazitätsgrenze)',complete:true}
  }
  loot[n.nodeType]=(loot[n.nodeType]||0)+n.amount;
  return {message:'+'+n.amount+' '+P.names[n.nodeType],complete:true}
 }
 const api={nodeInfo,create,reveal,visible,marker,nearest,label,begin,advance};
 if(typeof module!=='undefined')module.exports=api;else root.Regions=api
})(globalThis);
