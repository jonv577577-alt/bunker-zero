'use strict';
(function(root){
const BZ=root.BZ||require('./core');
const hardship=()=>root.Hardship||(typeof require==='function'?require('./hardship'):null);
const inventory=()=>root.Inventory||(typeof require==='function'?require('./inventory'):null);
const ranks=['Gewöhnlich','Selten','Episch','Legendär'];
const colors=['#e2eff8','#55c7ff','#dd89ff','#ffbf47'];
const gear={
 shield:['Panzerplatte','20 Schaden abfangen'],
 speed:['Schnellverschluss','10 Schüsse mit höherer Feuerrate'],
 ammo:['Kernmunition','6 Schüsse mit doppeltem Schaden'],
 kit:['Traumapack','Sofort bis zu 35 LP heilen']
};
function fill(q,random){
 const i=q.tier,bag=q.type==='pack',roll=n=>Math.floor(random()*n);
 const metal=(bag?[1,3,5]:[4,7,11,17])[i]+roll(i+3);
 const food=1+roll(3)+i;
 const mod=(i>=2?['ammo','shield','speed']:['speed','kit','shield'])[roll(3)];
 return Object.assign(q,{metal,food,mod,scrap:2+i,cell:bag?1:0})
}
function prepare(w,seed){
 w.random=BZ.rng(Math.imul(seed,0x9e3779b1)^132811);
 for(const q of w.items)fill(q,w.random);
 w.relay={type:'relay',x:15.35,y:6.14,phase:'off',time:0};
 w.items.push(w.relay);
}
function drop(w,e){
 if(e.dropped||e.hp>0||e.raid)return;
 e.dropped=true;
 const tier=e.max>=5?2:w.random()<.35?1:0;
 const q=fill({type:'pack',x:e.x,y:e.y,tier},w.random);
 if(w.hard){q.metal=Math.max(1,Math.floor(q.metal*.66));q.food=Math.max(0,Math.floor(q.food*.5));q.scrap=1;q.cell=(!w.hard.cellDrops||w.random()<.26)?1:0;w.hard.cellDrops=(w.hard.cellDrops||0)+q.cell;}
 w.items.push(q)
}
function nearest(w,p,level){
 let q=null,d=Infinity;
 for(const item of w.items){
  if(item.type==='relay'&&item.phase!=='off')continue;
  const r=item.type==='relay'?1.48:BZ.atHome(p)?1.2:level>=5?3.15:level>=2?1.97:1.28;
  const distance=BZ.dist(p,item);
  if(distance<=r&&distance<d&&BZ.clear(p,item,w.walls)){q=item;d=distance}
 }
 return q
}
function activate(w,p,loot){
 const q=w.relay;
 if(q.phase!=='off'||!loot.cell||BZ.dist(p,q)>1.48||!BZ.clear(p,q,w.walls))return false;
 loot.cell--;q.phase='charging';
 // Place both guards on the cleared approach to the relay.
 for(const x of [9.45,16.19]){
  const guard={x,y:7.71,hp:4,max:4};
  if(BZ.free(guard,w.walls)){if(w.hard)hardship().decorate(w,guard,w.enemies.length);w.enemies.push(guard)}
 }
 return true
}
function charge(w,p,dt){
 const q=w.relay;
 if(q.phase!=='charging')return;
 if(BZ.dist(q,p)<=2.6)q.time+=dt;
 if(q.time>=(q.required||8)/2&&!q.reinforced){
  q.reinforced=true;
  for(const [x,y] of [[11,5.32],[16.41,8.12]]){
   const e={x,y,hp:5,max:5};
   if(BZ.free(e,w.walls)&&BZ.dist(p,e)>1.2){if(w.hard)hardship().decorate(w,e,w.enemies.length);w.enemies.push(e)}
  }
 }
 if(w.hard&&q.time>=(q.required||8)*.75&&!q.third&&w.hard.risk>=2){
  q.third=true;
  for(const [x,y] of [[12.6,7.85],[17.1,5.2]]){
   const e={x,y,variant:'runner',hp:4,max:4};
   if(BZ.free(e,w.walls)&&BZ.dist(p,e)>1.45){hardship().decorate(w,e,w.enemies.length);w.enemies.push(e)}
  }
 }
 if(q.time+1e-8<(q.required||8))return;
 q.phase='done';
 const chest=fill({type:'chest',tier:3,x:q.x,y:q.y},w.random);
 if(w.hard){chest.metal=Math.floor(chest.metal*(w.hard.repeatRelay?.55:.76));chest.food=Math.max(2,Math.floor(chest.food*(w.hard.repeatRelay?.5:.69)));chest.scrap=3;}
 w.items.splice(w.items.indexOf(q),1,chest);
 w.gold=chest;
 return true
}
// A warning fixes the position of the burst. Move out before it discharges.
function pulse(w,p,loot,dt){
 const r=w.relay;
 if(r.phase!=='charging'){r.hazard=null;return}
 if(!r.hazard){
  const n=r.count||0;
  const times=w.hard?[1.5,(r.required||12)*.44,(r.required||12)*.76]:[1.5,5.3];
  if(n<times.length&&r.time>=times[n]&&BZ.dist(r,p)<=2.6){
   r.count=n+1;r.hazard={x:p.x,y:p.y,left:w.hard?1.05:1.25,duration:w.hard?1.05:1.25};return 'warn'
  }
  return
 }
 const h=r.hazard;
 h.left-=dt;
 if(h.left>0)return;
 r.hazard=null;r.blast={x:h.x,y:h.y,left:.32};
 if(BZ.dist(p,h)>1.23)return 'evade';
 const damage=w.hard?31+3*w.hard.risk:26;
 if(inventory())inventory().damage(p,loot,damage);else{const absorb=Math.min(loot.shield,damage);loot.shield-=absorb;p.hp-=damage-absorb}return 'hurt'
}
function take(w,p,loot,level,q,choice){
 if(!q||!w.items.includes(q)||q.type==='relay'||nearest(w,p,level)!==q)return false;
 if(choice!=='use'&&choice!=='scrap')return false;
 const m=q.metal+(choice==='scrap'?q.scrap:0);
 loot.metal+=m;loot.food+=q.food;loot.cell+=q.cell;
 if(choice==='use'){
  if(q.mod==='shield')loot.shield+=20;
  if(q.mod==='ammo')loot.ammo+=6;
  if(q.mod==='speed')loot.speed+=10;
  if(q.mod==='kit')p.hp=Math.min(100+BZ.armor(level),p.hp+35)
 }
 if(w.hard)hardship().mark(w,q);
 w.items.splice(w.items.indexOf(q),1);
 if(w.gold===q){w.gold=null;w.relay.phase='claimed';if(w.hard)w.hard.relayClaim=true}
 return m
}
// A find remains in the expedition until emptied; the extra can only be used once.
function selected(w,p,loot,level,q,choice,amounts){
 const I=inventory();
 if(!q||!w.items.includes(q)||q.type==='relay'||nearest(w,p,level)!==q)return {error:'Fund nicht erreichbar'};
 if(!['use','scrap','take','carry'].includes(choice))return {error:'Ungültige Auswahl'};
 if(choice!=='take'&&q.modUsed)return {error:'Extra bereits verwendet'};
 const picked={};for(const k of ['metal','food','cell']){
  const n=amounts[k]||0;if(!Number.isSafeInteger(n)||n<0||n>(q[k]||0))return {error:'Ungültige Menge'};picked[k]=n
 }
 const gain={...picked,metal:picked.metal+(choice==='scrap'?q.scrap:0)};
 if(choice==='carry'){const id=I.extraKey[q.mod];if(!id)return {error:'Unbekannter Fund'};gain[id]=1}
 if(!Object.values(gain).some(Boolean)&&choice==='take')return {error:'Wähle zuerst Vorräte'};
 if(!I.canAdd(loot,gain,w.inventory))return {error:'Rucksack voll · Weniger auswählen'};
 for(const k of ['metal','food','cell']){loot[k]=(loot[k]||0)+gain[k];q[k]-=picked[k]}
 if(choice==='carry'){const id=I.extraKey[q.mod];loot[id]=(loot[id]||0)+1}
 if(choice==='use'){
  if(q.mod==='shield')loot.shield+=20;
  if(q.mod==='ammo')loot.ammo+=6;
  if(q.mod==='speed')loot.speed+=10;
  if(q.mod==='kit')p.hp=Math.min(100+BZ.armor(level),p.hp+35)
 }
 if(choice!=='take')q.modUsed=true;
 if(w.hard)hardship().mark(w,q);
 if(q.modUsed&&!q.metal&&!q.food&&!q.cell){
  w.items.splice(w.items.indexOf(q),1);if(w.gold===q){w.gold=null;w.relay.phase='claimed';if(w.hard)w.hard.relayClaim=true}
 }
 return {gain,mod:choice==='use'?q.mod:null}
}
function marker(w,p,loot){
 if(w.gold)return w.gold;
 if(w.relay.phase==='claimed')return null;
 if(loot.cell||w.relay.phase==='charging')return w.relay;
 const packs=w.items.filter(q=>q.type==='pack');
 const points=packs.length?packs:w.enemies.filter(e=>e.hp>0);
 return points.reduce((a,b)=>!a||BZ.dist(p,b)<BZ.dist(p,a)?b:a,null)
}
const api={ranks,colors,gear,fill,prepare,drop,nearest,activate,charge,pulse,take,selected,marker};
if(typeof module!=='undefined')module.exports=api;else root.Supply=api
})(globalThis);
