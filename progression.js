'use strict';
// Research and workshop progression is a separate, optional schema-1 save extension.
(function(root){
 const BZ=root.BZ||require('./core');
 const materials=['fiber','parts','data'];
 const names={metal:'Metall',fiber:'Faser',parts:'Bauteile',data:'Daten'};
 const tech=[
  {id:'salvage',name:'Bergung',branch:'survival',cost:{metal:8},req:[],desc:'Rohstoffe 35% schneller bergen, Traglast +20.'},
  {id:'weave',name:'Schutzgewebe',branch:'survival',cost:{metal:11,fiber:6},req:['salvage'],desc:'15 zusätzliche Schutzpunkte beim Start.'},
  {id:'stamina',name:'Ausdauerpaket',branch:'survival',cost:{metal:15,fiber:8},req:['weave'],facility:['dorm',1],desc:'Sprintausdauer +50%.'},
  {id:'ammo',name:'Munitionslogistik',branch:'survival',cost:{metal:16,parts:6,data:4},req:['salvage','optics'],facility:['workshop',1],desc:'50% mehr Reservemunition bei neuen Expeditionen.'},
  {id:'ballistics',name:'Waffenbau',branch:'arms',cost:{metal:10,parts:2},req:[],desc:'Schaltet die Waffenforschung frei.'},
  {id:'scatter',name:'Breitstreuer',branch:'arms',cost:{metal:13,parts:4},req:['ballistics'],desc:'Bauplan: Bruchhammer.'},
  {id:'repeater',name:'Repetierwerk',branch:'arms',cost:{metal:20,parts:5,data:2},req:['ballistics'],facility:['workshop',1],desc:'Bauplan: Sturmkarabiner.'},
  {id:'precision',name:'Präzisionsmechanik',branch:'arms',cost:{metal:26,parts:7,data:4},req:['repeater','optics'],facility:['workshop',1],desc:'Bauplan: Frostnadel.'},
  {id:'pulse',name:'Ionentechnik',branch:'arms',cost:{metal:33,parts:9,data:8},req:['precision','signal'],facility:['workshop',2],desc:'Bauplan: Ionenlanze.'},
  {id:'scout',name:'Kartografie',branch:'world',cost:{metal:11,data:2},req:[],desc:'Schaltet das Aschewerk frei.'},
  {id:'optics',name:'Sensorsystem',branch:'world',cost:{metal:9,fiber:4,data:4},req:['scout'],desc:'Erhöht Karten-Aufklärungsradius.'},
  {id:'signal',name:'Tiefensignal',branch:'world',cost:{metal:18,parts:5,data:6},req:['scout','optics'],contract:'ash',desc:'Öffnet den Signalbruch nach einem gesicherten Aschewerk-Auftrag.'}
 ];
 const weapons={
  pistol:{name:'K-12',role:'Notfallwaffe',damage:1,range:7.4,mag:12,reserve:24,delay:.19,reload:1.18,pellets:1,velocity:28,color:'#ffd377',description:'Verlässliche Standardwaffe · begrenzte Reserve · präzise Einzelschüsse.'},
  spread:{name:'Bruchhammer',role:'Nahbereich',unlock:'scatter',cost:{metal:17,parts:5},damage:1,range:4.7,mag:5,reserve:12,delay:.48,reload:1.52,pellets:5,spread:.21,velocity:25,color:'#ffac65',description:'Fünf Projektile in einem Streufächer. Stark auf kurze Distanz.'},
  carbine:{name:'Sturmkarabiner',role:'Dauerfeuer',unlock:'repeater',facility:['workshop',1],cost:{metal:27,parts:7},damage:1,range:8.7,mag:20,reserve:36,delay:.11,reload:1.42,pellets:1,velocity:33,color:'#f9dc97',description:'Schnelle Schussfolge und großes Magazin. Hoher Verbrauch.'},
  needle:{name:'Frostnadel',role:'Distanz',unlock:'precision',facility:['workshop',1],cost:{metal:35,parts:9,data:3},damage:4,range:12.3,mag:4,reserve:10,delay:.73,reload:1.85,pellets:1,velocity:46,color:'#8ddefe',description:'Langsamere, besonders starke Präzisionsschüsse aus großer Entfernung.'},
  ion:{name:'Ionenlanze',role:'Durchschlag',unlock:'pulse',facility:['workshop',2],cost:{metal:46,parts:12,data:7},damage:3,range:10.2,mag:6,reserve:12,delay:.49,reload:1.68,pellets:1,pierce:1,velocity:37,color:'#dba0ff',description:'Energieprojektil durchschlägt einen zweiten Gegner auf derselben Linie.'}
 };
 const regions={
  north:{name:'Nordwald',size:62,risk:1,desc:'Schneewald, alte Versorgungslager und verlorener Konvoi.',colors:['#172d40','#85a4b6','#c9ebf3','#385362'],mission:'Verlorener Konvoi',reward:{metal:7,parts:2,data:2},steps:[{name:'Notruf-Terminal',x:24,y:15,work:1.7},{name:'Konvoi-Ladung',x:43,y:43,work:2.4}]},
  ash:{name:'Aschewerk',size:78,risk:2,unlock:'scout',desc:'Stillgelegte Industrie, wertvolle Bauteile und Distanzgegner.',colors:['#2c2527','#9b8371','#e3c2a0','#58463c'],mission:'Notstromnetz',reward:{metal:12,parts:5,data:4},steps:[{name:'Sicherungskasten',x:27,y:14,work:2,cost:{parts:1}},{name:'Pumpstation',x:52,y:37,work:3,cost:{parts:1}},{name:'Kontrollstelle',x:66,y:58,work:2.5}]},
  rift:{name:'Signalbruch',size:90,risk:3,unlock:'signal',desc:'Gletscherbruch, tiefe Ruinen, seltene Daten und starke Gegner.',colors:['#152b36','#598598','#aecfe2','#315766'],mission:'Verlorene Frequenz',reward:{metal:16,parts:4,data:7},steps:[{name:'Signal A',x:27,y:22,work:2.6},{name:'Signal B',x:55,y:41,work:3.2},{name:'Signal C',x:76,y:65,work:3.8}]}
 };
 const has=(o,k)=>Object.hasOwn(o,k),int=n=>Number.isSafeInteger(n)&&n>=0,ids=tech.map(n=>n.id),wids=Object.keys(weapons),rids=Object.keys(regions);
 const fresh=()=>({version:1,stock:{fiber:0,parts:0,data:0},tech:[],owned:['pistol'],equip:'pistol',region:'north',contracts:{north:0,ash:0,rift:0},explored:{north:[],ash:[],rift:[]}});
 function valid(v){
  return !!v&&v.version===1&&v.stock&&materials.every(k=>int(v.stock[k]))&&Array.isArray(v.tech)&&v.tech.every(k=>ids.includes(k))
   &&new Set(v.tech).size===v.tech.length&&v.tech.every(k=>tech.find(n=>n.id===k).req.every(x=>v.tech.includes(x)))&&Array.isArray(v.owned)&&v.owned.includes('pistol')&&v.owned.every(k=>wids.includes(k))
   &&new Set(v.owned).size===v.owned.length&&v.owned.every(k=>!weapons[k].unlock||v.tech.includes(weapons[k].unlock))&&v.owned.includes(v.equip)&&has(regions,v.region)
   &&(!regions[v.region].unlock||v.tech.includes(regions[v.region].unlock))&&v.contracts&&rids.every(k=>int(v.contracts[k]))&&(!v.tech.includes('signal')||v.contracts.ash>0)
   &&(!v.explored||rids.every(k=>Array.isArray(v.explored[k])&&v.explored[k].length<=625&&v.explored[k].every(c=>typeof c==='string'&&/^\d{1,2},\d{1,2}$/.test(c))))
 }
 const get=s=>valid(s?.progress)?(s.progress.explored?s.progress:{...s.progress,explored:fresh().explored}):fresh();
 const hasTech=(v,k)=>v.tech.includes(k);
 const clone=v=>({...v,stock:{...v.stock},tech:[...v.tech],owned:[...v.owned],contracts:{...v.contracts},explored:Object.fromEntries(rids.map(k=>[k,[...(v.explored?.[k]||[])]]))});
 const costText=cost=>Object.entries(cost||{}).map(([k,n])=>n+' '+names[k]).join(' · ');
 function affordable(s,cost){const v=get(s);return Object.entries(cost||{}).every(([k,n])=>(k==='metal'?s.metal:v.stock[k])>=n)}
 function facilityReady(s,facility){
  if(!facility)return true;
  const Shelter=root.Shelter||(typeof require==='function'?require('./shelter'):null);
  if(!Shelter)return false;
  const h=Shelter.get(s),st=Shelter.stats(h,s.fortify?.core??100);
  return h.rooms.some((r,i)=>r?.type===facility[0]&&r.level>=facility[1]&&st.online[i])
 }
 function facilityText(facility){return facility?(facility[0]==='workshop'?'Werkstatt':'Quartier')+' Stufe '+facility[1]+' mit Strom':''}
 function researchState(s,node){
  const v=get(s);
  if(v.tech.includes(node.id))return 'done';
  if(!node.req.every(k=>v.tech.includes(k))||node.contract&&!v.contracts[node.contract]||!facilityReady(s,node.facility))return 'locked';
  return affordable(s,node.cost)?'ready':'cost'
 }
 function change(s,action,id){
  if(!BZ.valid(s))return {error:'Ungültiger Spielstand'};
  const v=clone(get(s));let cost={},notice='';
  if(action==='research'){
   const n=tech.find(t=>t.id===id);if(!n)return {error:'Unbekannte Technologie'};
   if(researchState(s,n)!=='ready')return {error:'Voraussetzungen oder Rohstoffe fehlen'};
   cost=n.cost;v.tech.push(id);notice=n.name+' erforscht';
  }else if(action==='craft'){
   if(!has(weapons,id)||id==='pistol'||v.owned.includes(id)||!v.tech.includes(weapons[id].unlock)||!facilityReady(s,weapons[id].facility))return {error:'Bauplan fehlt oder Waffe bereits vorhanden'};
   cost=weapons[id].cost;if(!affordable(s,cost))return {error:'Material fehlt'};
   v.owned.push(id);notice=weapons[id].name+' hergestellt';
  }else if(action==='equip'){
   if(!v.owned.includes(id))return {error:'Waffe nicht im Arsenal'};
   v.equip=id;notice=weapons[id].name+' vorbereitet';
  }else if(action==='travel'){
   if(!has(regions,id)||regions[id].unlock&&!v.tech.includes(regions[id].unlock))return {error:'Region noch nicht erforscht'};
   v.region=id;notice='Nächstes Ziel: '+regions[id].name;
  }else return {error:'Unbekannte Aktion'};
  const next={...s,metal:s.metal-(cost.metal||0),progress:v};
  for(const k of materials)v.stock[k]-=cost[k]||0;
  if(!BZ.valid(next)||!valid(v))return {error:'Ungültiger Fortschritt'};
  return {next,notice}
 }
 function secure(s,loot,w){
  if(!s.progress&&!materials.some(k=>loot[k]>0)&&!w.contract?.done&&!w.visited?.size)return s;
  const v=clone(get(s));
  for(const k of materials){
   const amount=loot[k]??0;if(!int(amount)||!int(v.stock[k]+amount))throw Error('Rohstofflager voll');
   v.stock[k]+=amount;
  }
  if(w.contract?.done&&!w.contract.banked){
   if(!has(regions,w.region)||!int(v.contracts[w.region]+1))throw Error('Contract overflow');
   v.contracts[w.region]++;
  }
  if(w.visited&&has(regions,w.region))v.explored[w.region]=[...new Set([...v.explored[w.region],...w.visited])].slice(0,625);
  return {...s,progress:v}
 }
 const weight=loot=>(loot.metal||0)+(loot.food||0)*.6+(loot.fiber||0)*.4+(loot.parts||0)*1.5+(loot.data||0)*.2+(loot.cell||0)*2+(loot.extraShield||0)*1.2+(loot.extraSpeed||0)*.5+(loot.extraAmmo||0)*.7+(loot.extraKit||0)*.8;
 const limit=v=>45+(hasTech(v,'salvage')?20:0);
 const api={weight,limit,facilityReady,facilityText,materials,names,tech,weapons,regions,wids,rids,fresh,valid,get,hasTech,costText,affordable,researchState,change,secure};
 if(typeof module!=='undefined')module.exports=api;else root.Progress=api
})(globalThis);
