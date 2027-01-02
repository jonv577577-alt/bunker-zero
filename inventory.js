'use strict';
// Optional schema-1 equipment; the existing bank and all old saves stay unchanged.
(function(root){
 const BZ=root.BZ||require('./core'),P=root.Progress||require('./progression');
 const extras=['extraShield','extraSpeed','extraAmmo','extraKit'];
 const resources=['metal','food','fiber','parts','data','cell',...extras];
 const extraKey={shield:'extraShield',speed:'extraSpeed',ammo:'extraAmmo',kit:'extraKit'};
 const labels={metal:'Metall',food:'Nahrung',fiber:'Faser',parts:'Bauteile',data:'Daten',cell:'Energiezellen',extraShield:'Panzerplatte',extraSpeed:'Schnellverschluss',extraAmmo:'Kernmunition',extraKit:'Traumapack'};
 const stack={metal:8,food:5,fiber:8,parts:4,data:6,cell:2,extraShield:2,extraSpeed:2,extraAmmo:3,extraKit:2};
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
 // Optional saved stash of usable salvage. Old saves have an empty stash.
 const blankStash=()=>Object.fromEntries(extras.map(k=>[k,0]));
 function stash(s){const v=s?.salvage;return v?.version===1&&extras.every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)?Object.fromEntries(extras.map(k=>[k,v[k]])):blankStash()}
 function deposit(s,bag){
  if(!extras.some(k=>bag[k]))return s;
  const out=stash(s);for(const k of extras){const n=bag[k]??0;if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(out[k]+n))throw Error('Lager voll');out[k]+=n}
  return {...s,salvage:{version:1,...out}}
 }
 function useExtra(p,bag,key,level){
  if(!extras.includes(key)||!(bag[key]>0))return false;
  if(key==='extraKit'&&p.hp>=100+BZ.armor(level))return false;
  if(key==='extraShield')bag.shield=(bag.shield||0)+20;
  if(key==='extraSpeed')bag.speed=(bag.speed||0)+10;
  if(key==='extraAmmo')bag.ammo=(bag.ammo||0)+6;
  if(key==='extraKit')p.hp=Math.min(100+BZ.armor(level),p.hp+35);
  bag[key]--;if(bag.bankExtras)bag.bankExtras[key]=Math.max(0,(bag.bankExtras[key]||0)-1);return true
 }
 const rates={parts:2,extraShield:2,extraSpeed:2,extraAmmo:2,extraKit:1};
 // Recycling consumes saved stock in one validated transaction. No per-frame or reload income.
 function recycle(s,key,n){
  if(!BZ.valid(s)||!Object.hasOwn(rates,key)||!Number.isSafeInteger(n)||n<1)return {error:'Ungültige Auswahl'};
  const out=stash(s),v=P.get(s),stock={...v.stock},amount=n*rates[key];
  if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(s.metal+amount))return {error:'Lager voll'};
  if(key==='parts'){if(stock.parts<n)return {error:'Zu wenig im Lager'};stock.parts-=n}
  else {if(out[key]<n)return {error:'Zu wenig im Lager'};out[key]-=n}
  return {next:{...s,metal:s.metal+amount,progress:{...v,stock},salvage:{version:1,...out}},amount}
 }
 // No arbitrage: selling rates are lower than purchase rates.
 const market={food:[1,3],fiber:[1,2],parts:[2,5],data:[2,4],extraShield:[2,5],extraSpeed:[2,5],extraAmmo:[2,5],extraKit:[1,4]};
 function trade(s,key,n,mode){
  if(!BZ.valid(s)||!Object.hasOwn(market,key)||!Number.isSafeInteger(n)||n<1||!['buy','sell'].includes(mode))return {error:'Ungültiger Handel'};
  const out=stash(s),v=P.get(s),stock={...v.stock},buy=mode==='buy',cost=n*market[key][buy?1:0];
  const old=key==='food'?s.food:extras.includes(key)?out[key]:stock[key],value=old+(buy?n:-n),metal=s.metal+(buy?-cost:cost);
  if(!Number.isSafeInteger(cost)||!Number.isSafeInteger(value)||!Number.isSafeInteger(metal)||value<0||metal<0)return {error:'Nicht genug Vorräte oder Metall'};
  let food=s.food;if(key==='food')food=value;else if(extras.includes(key))out[key]=value;else stock[key]=value;
  return {next:{...s,food,metal,progress:{...v,stock},salvage:{version:1,...out}},amount:cost}
 }
 const api={extras,extraKey,stash,deposit,useExtra,rates,recycle,market,trade,resources,labels,stack,items,ids,fresh,valid,get,clone,stats,capacity,usedSlots,fits,projected,canAdd,change,damage};
 if(typeof module!=='undefined')module.exports=api;else root.Inventory=api
})(globalThis);
