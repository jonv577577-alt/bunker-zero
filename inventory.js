'use strict';
// Optional schema-1 equipment; the existing bank and all old saves stay unchanged.
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression');
 const resources=['metal','food','fiber','parts','data','cell'];
 const labels={metal:'Metall',food:'Nahrung',fiber:'Faser',parts:'Bauteile',data:'Daten',cell:'Energiezellen'};
 const stack={metal:8,food:5,fiber:8,parts:4,data:6,cell:2};
 const items={
  jacket:{name:'Gefütterte Feldjacke',slot:'armor',mass:2,protection:.23,cost:{metal:5,fiber:4},repair:{metal:2,fiber:1},detail:'23 % weniger LP-Schaden, 2 kg, nutzt sich ab.'},
  plate:{name:'Verstärkte Schutzweste',slot:'armor',mass:7,protection:.43,slow:.09,cost:{metal:15,fiber:6,parts:4},repair:{metal:4,parts:1},facility:['workshop',1],tech:'weave',detail:'43 % weniger LP-Schaden, 7 kg, Bewegung −9 %, verschleißt.'},
  pack:{name:'Expeditionsrucksack',slot:'pack',mass:2,bonus:12,slots:4,slow:.025,cost:{metal:9,fiber:6},detail:'+12 kg und +4 Stapelplätze, 2 kg Eigengewicht.'},
  grip:{name:'Stabilisator',slot:'grip',mass:.7,spread:.72,cost:{metal:7,parts:3},facility:['workshop',1],tech:'ballistics',detail:'Weniger Streuung bei Bewegung und Schussfolgen (−28 %).'},
  feed:{name:'Ladehilfe',slot:'feed',mass:.5,reload:.80,cost:{metal:8,parts:3},facility:['workshop',1],tech:'ballistics',detail:'20 % schneller nachladen, ohne zusätzliche Munition.'}
 };
 const ids=Object.keys(items),slots=['armor','pack','grip','feed'];
 const fresh=()=>({version:1,owned:{},equipped:{armor:null,pack:null,grip:null,feed:null}});
 const valid=v=>!!v&&v.version===1&&v.owned&&v.equipped&&Object.keys(v.owned).every(k=>ids.includes(k)&&Number.isInteger(v.owned[k])&&v.owned[k]>=0&&v.owned[k]<=100)&&Object.keys(v.equipped).length===slots.length&&slots.every(k=>v.equipped[k]===null||ids.includes(v.equipped[k])&&Object.hasOwn(v.owned,v.equipped[k])&&items[v.equipped[k]].slot===k);
 const get=s=>valid(s?.equipment)?s.equipment:fresh();
 const clone=v=>({version:1,owned:{...v.owned},equipped:{...v.equipped}});
 function stats(v){
  const out={mass:0,limit:0,slots:0,speed:1,spread:1,reload:1,protection:0};
  for(const id of Object.values(v.equipped)){
   if(!id)continue;
   const d=items[id];out.mass+=d.mass;out.limit+=d.bonus||0;out.slots+=d.slots||0;out.speed*=1-(d.slow||0);out.spread*=d.spread||1;out.reload*=d.reload||1;
   if(d.protection&&v.owned[id]>0)out.protection=d.protection;
  }
  return out
 }
 function capacity(s,v=get(s),bonus=0){
  const x=stats(v),progress=P.get(s);
  return {kg:P.limit(progress)+bonus+x.limit-x.mass,slots:12+(P.hasTech(progress,'salvage')?3:0)+x.slots,mass:x.mass}
 }
 const usedSlots=bag=>resources.reduce((a,k)=>a+Math.ceil(Math.max(0,bag[k]||0)/stack[k]),0);
 const fits=(bag,limit)=>!limit||(P.weight(bag)<=limit.kg+1e-8&&usedSlots(bag)<=limit.slots);
 function projected(bag,take,consume={}){
  return Object.fromEntries(resources.map(k=>[k,(bag[k]||0)+(take[k]||0)-(consume[k]||0)]))
 }
 const canAdd=(bag,take,limit,consume)=>fits(projected(bag,take,consume),limit);
 function change(s,action,id){
  if(!BZ.valid(s)||!ids.includes(id))return {error:'Unbekannte Ausrüstung'};
  const v=clone(get(s)),d=items[id];let cost,notice;
  if(action==='craft'){
   if(Object.hasOwn(v.owned,id))return {error:'Bereits hergestellt'};
   if(d.tech&&!P.hasTech(P.get(s),d.tech)||d.facility&&!P.facilityReady(s,d.facility))return {error:'Forschung oder versorgte Werkstatt fehlt'};
   cost=d.cost;if(!P.affordable(s,cost))return {error:'Rohstoffe fehlen'};
   v.owned[id]=100;notice=d.name+' hergestellt';
  }else if(action==='equip'){
   if(!Object.hasOwn(v.owned,id))return {error:'Nicht hergestellt'};
   v.equipped[d.slot]=v.equipped[d.slot]===id?null:id;notice=d.name+(v.equipped[d.slot]?' ausgerüstet':' abgelegt');
  }else if(action==='repair'){
   if(!d.repair||!Object.hasOwn(v.owned,id)||v.owned[id]===100)return {error:'Keine Reparatur erforderlich'};
   if(d.facility&&!P.facilityReady(s,d.facility))return {error:'Versorgte Werkstatt fehlt'};
   cost=d.repair;if(!P.affordable(s,cost))return {error:'Rohstoffe fehlen'};
   v.owned[id]=Math.min(100,v.owned[id]+45);notice=d.name+' repariert';
  }else return {error:'Unbekannte Aktion'};
  const next={...s,equipment:v};
  if(cost){
   next.metal=s.metal-(cost.metal||0);
   const progress=P.get(s);next.progress={...progress,stock:{...progress.stock}};
   for(const k of P.materials)next.progress.stock[k]-=cost[k]||0;
  }
  return {next,notice}
 }
 // Temporary shield absorbs first; reusable armor loses actual condition.
 function damage(p,loot,amount){
  const shield=Math.min(loot.shield||0,amount);loot.shield=(loot.shield||0)-shield;
  let rest=amount-shield,armor=0;
  const id=p.kit?.equipped?.armor;
  if(id&&rest>0&&items[id]&&p.kit.owned[id]>0){
   armor=Math.min(p.kit.owned[id],Math.floor(rest*items[id].protection));
   if(armor>0){p.kit.owned[id]=Math.max(0,p.kit.owned[id]-Math.ceil(armor*1.4));p.kitDirty=true;rest-=armor}
  }
  p.hp-=rest;return {hurt:rest,armor,shield}
 }
 const api={resources,labels,stack,items,ids,fresh,valid,get,clone,stats,capacity,usedSlots,fits,projected,canAdd,change,damage};
 if(typeof module!=='undefined')module.exports=api;else root.Inventory=api
})(globalThis);
