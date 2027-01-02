'use strict';
// An original simulated living world. Time is expedition time, never real-time while away.
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression'),R=root.Regions||require('./regions');
 const factions={
  wardens:{name:'Nordwacht',color:'#69ded0',identity:'Sichern Notrufe und versorgen entlegene Stationen.',resident:'Rhea'},
  nomads:{name:'Freie Händler',color:'#eeba79',identity:'Bergen Schrott, handeln und kennen die verlassenen Routen.',resident:'Soren'}
 },ids=Object.keys(factions),resources=['metal','food','fiber','parts','data'],names={...P.names,food:'Nahrung'};
 const weatherNames={clear:'Klar',fog:'Nebel',storm:'Sturm'};
 const fresh=()=>({version:1,clock:80,rep:{wardens:0,nomads:0},trades:0,events:0,patron:null});
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 function valid(v){return !!v&&v.version===1&&Number.isFinite(v.clock)&&v.clock>=0&&v.clock<=1e9&&v.rep&&ids.every(k=>count(v.rep[k])&&v.rep[k]<=20)&&count(v.trades)&&count(v.events)&&(!v.patron||ids.includes(v.patron))}
 const get=s=>valid(s?.life)?s.life:fresh();
 const pending=w=>!!w.life&&(w.life.trades>0||w.life.events>0||ids.some(k=>w.life.rep[k]>0)||!!w.life.patron);
 function secure(s,w){
  if(!w.life)return s;
  const old=get(s),l=w.life,next={...old,clock:Math.min(1e9,l.clock),rep:Object.fromEntries(ids.map(k=>[k,Math.min(20,old.rep[k]+l.rep[k])])),trades:old.trades+l.trades,events:old.events+l.events,patron:l.patron||old.patron||null};
  if(!valid(next))throw Error('Ungültiger Weltfortschritt');return {...s,life:next}
 }
 const weatherAt=(age,seed,region)=>{
  if(age<48)return 'clear';
  const roll=BZ.rng((Math.floor(age/48)*99371+seed*79+(region==='rift'?329:region==='ash'?11:97))>>>0)();
  return roll<.4?'fog':roll<.72?'storm':'clear'
 };
 function conditions(l){
  const hour=(l?.clock??80)/10%24,minutes=Math.floor(hour*60);
  const time=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  const night=Math.max(0,Math.min(1,(6-hour)/2.4,(hour+8)/2.4),Math.min(1,(hour-18)/2.4,(30-hour)/2.4));
  const phase=hour<5||hour>=20?'Nacht':hour<7?'Morgengrauen':hour>=18?'Abend':'Tag',weather=l?.weather||'clear';
  return {time,phase,night,weather,weatherLabel:weatherNames[weather],sprint:weather==='storm'?1.32:1,reveal:weather==='fog'?.64:weather==='storm'?.82:night>.55?.76:1,enemySight:weather==='fog'?7:night>.55?8:10}
 }
 function point(w,x,y,min=.48,avoid=[]){
  for(let i=0;i<180;i++){
   const a=i*2.39996,r=i===0?0:Math.sqrt(i)*.56,q={x:Math.min(w.size-1,Math.max(1,x+Math.cos(a)*r)),y:Math.min(w.size-1,Math.max(1,y+Math.sin(a)*r))};
   if(BZ.dist(q,BZ.home)>6&&BZ.free(q,w.walls,min)&&avoid.every(o=>BZ.dist(q,o)>2.0)&&w.items.every(o=>BZ.dist(q,o)>1.65)&&w.nodes.every(o=>BZ.dist(q,o)>1.55)&&w.contract.steps.every(o=>BZ.dist(q,o)>2.4))return q
  }
  return null
 }
 function create(w,seed,s){
  const saved=get(s),l={clock:saved.clock,age:0,weatherOffset:Math.max(0,saved.clock-80),seed,weather:weatherAt(Math.max(0,saved.clock-80),seed,w.region),rep:{wardens:0,nomads:0},trades:0,events:0,camps:[],npcs:[],patron:null,nextEvent:25,serial:0,event:null,tracked:false,offersUsed:{}};
  w.life=l;
  const coords=w.region==='north'?[[17.8,13.7],[29.5,26.8]]:w.region==='ash'?[[18.8,17.4],[37,30]]:[[19.9,19.7],[42,32]];
  for(let i=0;i<2;i++){
   const faction=ids[i],at=point(w,...coords[i],.72,[...l.camps,...w.enemies.filter(e=>BZ.dist(e,{x:coords[i][0],y:coords[i][1]})<4)]);
   if(!at)continue;
   const camp={...at,lifeType:'camp',faction};
   l.camps.push(camp);
   const spots=[];
   for(let j=0;j<20&&spots.length<4;j++){
    const a=j*2.4,q={x:at.x+1.25*Math.cos(a),y:at.y+1.25*Math.sin(a)};
    if(BZ.free(q,w.walls,.28)&&BZ.clear(at,q,w.walls,.25)&&spots.every(v=>BZ.dist(v,q)>.7))spots.push(q);
   }
   const start=spots[0]||at;
   l.npcs.push({...start,lifeType:'npc',faction,name:factions[faction].resident,role:'trader',id:i,route:spots.length>1?spots:[start],way:0,wait:2,dir:0,walk:false});
   const roam=point(w,at.x+5,at.y+4,.56,[...l.camps,...l.npcs]);
   if(roam){
    const route=[roam];
    for(let j=0;j<16&&route.length<5;j++){
     const a=j*2.399,r=1.6+j*.11,q={x:roam.x+Math.cos(a)*r,y:roam.y+Math.sin(a)*r};
     if(BZ.free(q,w.walls,.3)&&BZ.clear(route.at(-1),q,w.walls,.27)&&BZ.clear(q,roam,w.walls,.27))route.push(q)
    }
    l.npcs.push({...roam,lifeType:'npc',faction,name:i?'Mika':'Tess',role:'scout',id:i,route,way:0,wait:1,dir:0,walk:false});
   }
  }
  for(const e of w.enemies)if(e.variant){e.patrol={x:e.x,y:e.y,dir:(e.x+e.y)*.71,turn:0}}
  return l
 }
 const events=[
  {id:'cargo',name:'Versorgungskapsel',desc:'Eine abgeworfene Kapsel wurde geortet. Entscheide, ob du Vorräte für Nordwacht oder Händler sicherst.',sprite:2,variants:[{title:'Für Nordwacht bergen',faction:'wardens',cost:{},gain:{food:5,parts:2},rep:2},{title:'Für Händler bergen',faction:'nomads',cost:{},gain:{metal:6,data:2},rep:2}]},
  {id:'signal',name:'Defekter Relaismast',desc:'Die alte Relaisstation ist ausgefallen. Eine Reparatur kostet Teile, Schrottbergung dagegen bringt weniger.',sprite:3,variants:[{title:'Relais reparieren',faction:'wardens',cost:{parts:2},gain:{metal:5,data:4},rep:2},{title:'Ersatzteile bergen',faction:'nomads',cost:{},gain:{parts:2},rep:1}]},
  {id:'courier',name:'Verirrter Kurier',desc:'Ein Kurier sitzt ohne Vorräte fest. Hilf ihm bei der Rückkehr oder tausche gegen Handelsware.',sprite:1,variants:[{title:'Nahrung abgeben',faction:'nomads',cost:{food:2},gain:{parts:3,data:2},rep:2},{title:'Verband und Nahrung teilen',faction:'wardens',cost:{food:1,fiber:2},gain:{metal:4,data:2},rep:2}]}
 ];
 function eventStart(w){
  const l=w.life,def=events[(l.seed+l.serial)%events.length],idx=l.serial++;
  const r=BZ.rng(l.seed*389+idx*7919), center=idx===0?{x:22,y:17}:{x:Math.min(w.size-8,20+r()*(w.size-30)),y:Math.min(w.size-8,16+r()*(w.size-27))};
  const q=point(w,center.x,center.y,.55,[...l.camps,...l.npcs]);
  if(!q){l.nextEvent=l.age+15;return null}
  return l.event={...q,lifeType:'event',def:events.indexOf(def),left:120,done:false,id:idx}
 }
 function step(w,p,dt){
  const l=w.life;if(!l)return null;
  l.age+=dt;l.clock=Math.min(1e9,l.clock+dt);
  const current=weatherAt(l.age+l.weatherOffset,l.seed,w.region);let message=null;
  if(current!==l.weather){l.weather=current;message=current==='clear'?'Wetter klart auf':current==='fog'?'Nebel zieht auf · Kartenaufklärung eingeschränkt':'Sturm zieht auf · Sprint kostet mehr Ausdauer'}
  if(l.event&&!l.event.done){l.event.left-=dt;if(l.event.left<=0){l.event=null;l.tracked=false;l.nextEvent=l.age+42;message='Funksignal verloren · Ereignis abgelaufen'}}
  if(l.event?.done){l.event=null;l.nextEvent=l.age+58;l.tracked=false}
  if(!l.event&&l.age>=l.nextEvent){const q=eventStart(w);if(q)message='Funksignal · '+events[q.def].name+' – auf der Karte markieren'}
  // Patrol only nearby expanded-region opponents: distant actors are culled.
  for(const e of w.enemies){
   if(!e.patrol||e.hp<=0||e.wind)continue;const d=BZ.dist(e,p);
   if(d<10.5||d>24)continue;
   const a=e.patrol,dist=BZ.dist(e,a);
   if(dist>2.8)a.dir=Math.atan2(a.y-e.y,a.x-e.x);
   const q={x:e.x+Math.cos(a.dir)*.5,y:e.y+Math.sin(a.dir)*.5};
   if(!BZ.free(q,w.walls,.28)){a.dir+=1.2;continue}
   BZ.move(e,Math.cos(a.dir)*dt*.48,Math.sin(a.dir)*dt*.48,w.walls)
  }
  for(const n of l.npcs){
   if(BZ.dist(n,p)<1.9){n.walk=false;continue}
   if(n.role==='scout'){
    const threat=w.enemies.find(e=>e.hp>0&&BZ.dist(e,n)<2.1&&BZ.clear(e,n,w.walls));
    if(threat&&BZ.dist(n,n.route[0])<3.8){const dx=n.x-threat.x,dy=n.y-threat.y,d=Math.max(.01,Math.hypot(dx,dy));const old={x:n.x,y:n.y};BZ.move(n,dx/d*dt*1.65,dy/d*dt*1.65,w.walls);n.walk=BZ.dist(old,n)>.00001;n.dir=Math.atan2(dy,dx);continue}
   }
   if(n.wait>0){n.wait-=dt;n.walk=false;continue}
   const target=n.route[n.way],d=BZ.dist(n,target);
   if(d<.21){n.way=(n.way+1)%n.route.length;n.wait=n.role==='trader'?2.4:1.5;n.walk=false;continue}
   const old={x:n.x,y:n.y};
   BZ.pursue(n,target,w.walls,dt*(n.role==='scout'?.92:.65));
   // BZ.pursue intentionally stops for melee; NPCs complete the final short segment.
   if(d<.7)BZ.move(n,(target.x-n.x)/d*Math.min(d,dt*.7),(target.y-n.y)/d*Math.min(d,dt*.7),w.walls);
   n.walk=BZ.dist(old,n)>.00001;if(n.walk)n.dir=Math.atan2(n.y-old.y,n.x-old.x);
   else{n.way=(n.way+1)%n.route.length;n.wait=1}
  }
  return message
 }
 function nearest(w,p){
  if(!w.life)return null;
  const l=w.life,all=[...l.npcs,...(l.event&&!l.event.done?[l.event]:[])];
  return all.reduce((best,q)=>BZ.dist(p,q)<1.6&&BZ.clear(p,q,w.walls)&&(!best||BZ.dist(p,q)<BZ.dist(p,best))?q:best,null)
 }
 function reputation(s,w,id){return Math.min(20,get(s).rep[id]+(w.life?.rep[id]||0))}
 function label(q){return q.lifeType==='event'?events[q.def].name:q.name}
 function costText(v){return Object.entries(v).map(([k,n])=>n+' '+names[k]).join(' · ')||'kostenlos'}
 function can(loot,cost){return Object.entries(cost).every(([k,n])=>(loot[k]||0)>=n)}
 function offers(w,s,q){
  const l=w.life;
  if(!q||!l)return [];
  if(q.lifeType==='event')return events[q.def].variants.map((v,i)=>({...v,key:'event:'+q.id+':'+i}));
  if(q.role==='scout')return [{title:'Route und Funksignale besprechen',key:'intel:'+q.name,intel:true,cost:{},gain:{}}];
  const faction=q.faction,rep=reputation(s,w,faction),discount=rep>=3?1:0;
  const items=faction==='wardens'?[
   {title:'Vorräte für den Außenposten',cost:{food:3-discount},gain:{parts:2,data:1},rep:1},
   {title:'Fasern gegen Notration',cost:{fiber:3-discount},gain:{food:3,metal:1},rep:1},
   {title:'Vertrauenslieferung',cost:{parts:3},gain:{metal:6,data:4},rep:1,unlock:6}
  ]:[
   {title:'Schrott gegen Proviant',cost:{parts:2},gain:{food:4+discount},rep:1},
   {title:'Metall gegen Daten',cost:{metal:4-discount},gain:{fiber:2,data:2},rep:1},
   {title:'Spezialkiste',cost:{metal:6},gain:{parts:4,data:3},rep:1,unlock:6}
  ];
  const partner=l.patron||get(s).patron;
  items.push({title:partner===faction?'Aktive Partnerschaft':faction==='wardens'?'Partnerschaft: +15 Startschutz':'Partnerschaft: +15 Traglast',cost:{},gain:{},rep:0,unlock:6,patron:true,active:partner===faction});
  return items.map((v,i)=>({...v,key:q.name+':'+i,faction,locked:!!(rep<(v.unlock||0)||v.active||v.patron&&l.patron)}))
 }
 function detail(w,s,q){
  if(q.lifeType==='event'){const d=events[q.def];return {tag:'FUNKSIGNAL · '+Math.ceil(q.left)+' s',name:d.name,desc:d.desc}}
  const f=factions[q.faction],rep=reputation(s,w,q.faction);
  return {tag:f.name.toUpperCase()+' · RUF '+rep+'/20',name:q.name,desc:(q.role==='scout'?'„Ich bin auf Erkundung. Die Karte zeigt dir unser Lager. Hör auf die Funksignale – sie sind zeitlich begrenzt.“':f.identity+'\nTausche unterwegs Rohstoffe aus deinem Rucksack. Ab Ruf 3 bekommst du bessere Konditionen, ab Ruf 6 Zugriff auf Spezialware und eine Partnerschaft. Du kannst nur einen aktiven Partner haben.')+'\nRuf und Beute werden erst beim Bunker gesichert.'}
 }
 function act(w,p,s,loot,q,key){
  const l=w.life;if(!q||!l||nearest(w,p)!==q)return {error:'Zu weit entfernt'};
  const o=offers(w,s,q).find(a=>a.key===key);
  if(!o||o.locked||l.offersUsed[key]||q.done)return {error:'Angebot nicht verfügbar'};
  if(!can(loot,o.cost))return {error:'Es fehlen Vorräte im Rucksack'};
  for(const k of resources){
   const next=(loot[k]||0)-(o.cost[k]||0)+(o.gain[k]||0);
   if(!count(next))return {error:'Rucksack voll'}
  }
  if(w.inventory&&!(root.Inventory||require('./inventory')).canAdd(loot,o.gain,w.inventory,o.cost))return {error:'Rucksack voll · Mache zuerst Platz'};
  for(const k of resources)loot[k]=(loot[k]||0)-(o.cost[k]||0)+(o.gain[k]||0);
  l.offersUsed[key]=true;
  if(o.patron){l.patron=o.faction;return {notice:'Partnerschaft zugesagt · Zurück zum Bunker, um sie zu sichern'}}
  if(o.intel){const target=l.event||l.camps.find(a=>a.faction===q.faction);if(target)R.reveal(w,target,true);return {notice:'Route markiert · Schau auf die Karte'}}
  if(o.faction)l.rep[o.faction]=Math.min(20,l.rep[o.faction]+o.rep);
  if(q.lifeType==='event'){q.done=true;l.events++;l.tracked=false}else l.trades++;
  return {notice:(q.lifeType==='event'?'Ereignis abgeschlossen':'Tausch abgeschlossen')+' · '+costText(o.gain)+' · Zum Bunker sichern'}
 }
 const perks=s=>({shield:get(s).patron==='wardens'?15:0,weight:get(s).patron==='nomads'?15:0});
 const marker=w=>w.life?.tracked&&w.life.event&&!w.life.event.done?w.life.event:null;
 const api={factions,ids,events,valid,fresh,get,pending,secure,conditions,weatherAt,create,step,nearest,label,offers,detail,act,marker,costText,can,reputation,perks};
 if(typeof module!=='undefined')module.exports=api;else root.Living=api
})(globalThis);
