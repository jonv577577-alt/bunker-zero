'use strict';
const $=id=>document.getElementById(id);
let store;
try{store=localStorage}catch{}
let s=BZ.load(store),seed=47+s.runs,world,p,loot,beam=null,hit=0,dir=.4,t=0,paused=true,drone=null,buildTime=-10,started=false;
let gun,guns={},sprintOn=false,lastReveal=-1,labTab='research',aimStick=null,origin=null,opened=null,foot=0;
let encounter=null,encounterOptions=[];
let inBunker=false,inside=null,panelTarget=null,panelActions=[],bunkerFoot=0;
let salvageMode="recycle",salvagePending=null;
let fortCell=40,fortType='wall',lootSelection={},bagPending=null,lastGearWrite=-100;
let keys={},joy=[0,0],stickId=null,fireId=null,expire=0;
function say(message,seconds=2.2){$('msg').textContent=message;expire=t+seconds}
if(Fortify.get(s).active){try{const recovered=Fortify.interrupted(s);BZ.save(store,recovered);s=recovered}catch{}}
function reset(){
  const v=Progress.get(s),stamina=Progress.hasTech(v,'stamina')?150:100;
  p={...BZ.home,hp:100+BZ.armor(s.level),vx:0,vy:0,stamina,maxStamina:stamina,hunger:100,treatment:0,stagger:0,kit:Inventory.clone(Inventory.get(s)),kitDirty:false};
  loot={metal:0,food:0,cell:0,shield:0,ammo:0,speed:0,fiber:0,parts:0,data:0,bankExtras:{}};
  guns={pistol:Combat.make('pistol',Progress.hasTech(v,'ammo'))};if(v.equip!=='pistol')guns[v.equip]=Combat.make(v.equip,Progress.hasTech(v,'ammo'));gun=guns[v.equip];
  world=Regions.create(seed,v.region);for(const cell of v.explored[v.region])world.visited.add(cell);Supply.prepare(world,seed);const sites=world.items.map(o=>({x:o.x,y:o.y}));Hardship.prepare(world,s);Living.create(world,seed,s);encounter=null;
  if(world.region==='north')Shelter.prepareRescue(world,Shelter.get(s));
  Fortify.prepare(world,s,sites);refreshKit();
  loot.shield=Shelter.stats(Shelter.get(s),Fortify.get(s).core).shield+(Progress.hasTech(v,'weave')?15:0)+Living.perks(s).shield;
  drone=Wing.create(p,s.level);buildTime=-10;beam=null;hit=0;sprintOn=false;lastReveal=-1
}
reset();
try{store.setItem('bz.check','1');store.removeItem('bz.check')}catch{say('Speicher blockiert · Kein Speichern möglich',6);$('storage').textContent='Speicher blockiert.'}
function commit(next,gearChange=false){
  if(p?.kitDirty&&!gearChange)next={...next,equipment:Inventory.clone(p.kit)};
  try{BZ.save(store,next);s=next;if(p)p.kitDirty=false;return true}catch{say('Speichern fehlgeschlagen. Beute bleibt erhalten.');return false}
}
function refreshKit(){
 if(!p?.kit||!world)return;
 world.inventory=Inventory.capacity(s,p.kit,Living.perks(s).weight);
 const mods=Inventory.stats(p.kit);for(const g of Object.values(guns))g.mods=mods
}
function wearSave(){
 if(p.kitDirty&&t-lastGearWrite>1){lastGearWrite=t;commit(s)}
}
function secure(){
  if(engine.id!=='game'||!BZ.atHome(p)||Fortify.locked(world))return;
  if(world.fort?.warning<=0&&Fortify.available(s,world,p)){startRaid(true);return}
  const rescued=Shelter.ready(world,p);
  if(world.rescue?.found&&!rescued)return say('Warte, bis Ivo den Bunker erreicht hat.');
  const expedition=loot.metal||loot.food||loot.fiber||loot.parts||loot.data||Inventory.extras.some(k=>(loot[k]||0)>(loot.bankExtras[k]||0))||rescued||world.contract.done||Living.pending(world)||Hardship.pending(world);
  if(!expedition){
    if(!Inventory.extras.some(k=>loot[k]))return say('Sammle zuerst Beute oder Rohstoffe.');
    let returned;try{returned=Inventory.deposit(s,loot)}catch{return say('Lager voll. Beute bleibt erhalten.')}
    if(commit(returned)){for(const k of Inventory.extras)loot[k]=0;loot.bankExtras={};say('Gegenstände zurück im Lager.')}
    return
  }
  let next;
  try{next=Inventory.deposit(Hardship.secure(Living.secure(Progress.secure(Shelter.settle(BZ.extract(warningSnapshot(s),loot),rescued),loot,world),world),world),loot)}catch{return say('Lager voll. Beute bleibt erhalten.')}
  if(commit(next)){
    say(rescued?'Ivo gerettet · Er lebt jetzt im Bunker.':world.contract.done?'Auftrag und Rohstoffe gesichert · Forschung verfügbar':'Gesichert · '+loot.metal+' Metall · '+loot.food+' Nahrung · '+resourceText(loot));
    Score.cue('secure');seed++;reset()
  }
}
function upgrade(){
  if(engine.id!=='game'||!BZ.atHome(p)||Fortify.locked(world))return;
  if(s.level>=7)return say('Bunker vollständig ausgebaut');
  const cost=Hardship.costLevel(s.level);if(s.metal<cost)return say('Noch '+(cost-s.metal)+' Metall im Lager nötig');
  let next={...s,metal:s.metal-cost,level:s.level+1};
  if(commit(next)){
    p.hp+=10;buildTime=t;Score.cue('build');
    if(!drone)drone=Wing.create(p,s.level);
    say('Stufe '+s.level+' · '+Wing.names[s.level]+' aktiv',3)
  }
}
function heal(){
 if(engine.id!=='game')return;
 const max=100+BZ.armor(s.level);
 if(p.hp>=max)return say('Gesundheit voll',1);
 if(!BZ.atHome(p)||Fortify.active(world)){
  if(p.treatment)return say('Behandlung läuft · Stillhalten',1);
  if(loot.food<3)return say('Im Feld brauchst du 3 Nahrung im Rucksack');
  if(Math.hypot(p.vx,p.vy)>.25||fireId!==null||keys.Space)return say('Zum Heilen stillstehen');
  p.treatment=1.65;p.healHp=p.hp;return say('Feldverband · 1,65 s stillhalten',2)
 }
 if(loot.food>=2)loot.food-=2;
 else if(s.food>=2){if(!commit({...s,food:s.food-2}))return}
 else return say('Du brauchst 2 Nahrung');
 p.hp=Math.min(max,p.hp+(s.level>=4?55:35));Score.cue('supply');say('Verband angelegt',1)
}
function eat(){
 if(engine.id!=='game')return;
 if(p.hunger>=95)return say('Du bist bereits satt');
 if(loot.food>0)loot.food--;
 else if(BZ.atHome(p)&&s.food>0){if(!commit({...s,food:s.food-1}))return}
 else return say('Keine Nahrung im Rucksack');
 p.hunger=Math.min(100,p.hunger+38);Score.cue('supply');say('Ration gegessen · +38 Sättigung')
}
function treat(dt){
 if(!p.treatment)return;
 if(Math.hypot(p.vx||0,p.vy||0)>.22||fireId!==null||keys.Space||p.hp<p.healHp){p.treatment=0;say('Feldverband abgebrochen');return}
 p.treatment=Math.max(0,p.treatment-dt);
 if(!p.treatment&&loot.food>=3){
  loot.food-=3;p.hp=Math.min(100+BZ.armor(s.level),p.hp+(s.level>=4?36:25));Score.cue('supply');say('Feldverband abgeschlossen',2)
 }
}
function fire(){
 if(engine.id!=='game')return;
 if(BZ.atHome(p)&&!Fortify.active(world)){if(t>expire)say('Sicherheitszone · Erst den Bunkerbereich verlassen',1);return}
 const a=Combat.shoot(gun,p,world,loot,aimStick);
 if(!a){
  if(!gun.ammo&&!gun.reload&&gun.reserve===0){if(t>expire)say('Keine Munition · Mit Waffe zur K-12 wechseln',2)}else if(!gun.delay&&!gun.reload&&!aimStick&&t>expire)say('Kein Ziel · Zum freien Zielen ziehen',.66);
  return
 }
 Score.cue(gun.id==='spread'?'scatter':gun.id==='needle'?'precision':gun.id==='ion'?'ionfire':'fire');if(gun.reload)Score.cue('reload');if(p.treatment){p.treatment=0;say('Feldverband abgebrochen')}
 dir=Math.atan2((a.x+a.y)*.5,a.x-a.y);
 beam={until:t+.082}
}
function interact(){
 if(engine.id==='bunker')return useInterior();
 if(engine.id!=='game')return;
 const door=Fortify.nearestDoor(world,p);
 if(door){
  if(Fortify.active(world)){if(Fortify.toggleDuringRaid(world,s,p,door.cell)){Score.cue('hatch');say(door.open?'Tor geschlossen':'Tor geöffnet')}else say('Torbereich besetzt');return}
  const change=Fortify.change(s,world,p,'toggle',door.cell);
  if(change.next&&commit(change.next)){Fortify.sync(world,s);Score.cue('hatch');say(change.msg)}else say(change.error||'Speichervorgang fehlgeschlagen');return
 }
 if(Fortify.active(world))return;
 if(Shelter.nearRescue(world,p)){
  if(loot.food>0)loot.food--;
  else return say('Ivo braucht 1 Nahrung im Rucksack. Öffne eine Vorratskiste.');
  world.rescue.found=true;world.rescue.trail=[{x:p.x,y:p.y}];Score.cue('supply');return say('Ivo folgt dir · Gemeinsam zurück zum Bunker.',3.5)
 }
 const q=Supply.nearest(world,p,s.level),node=Regions.nearest(world,p),meeting=Living.nearest(world,p);
 if(meeting&&(!q||BZ.dist(p,meeting)<BZ.dist(p,q))&&(!node||BZ.dist(p,meeting)<BZ.dist(p,node)))return openEncounter(meeting);
 if(node&&(!q||BZ.dist(p,node)+.18<BZ.dist(p,q))){
  const result=Regions.begin(world,p,node,loot,Progress.get(s));
  say(result.error||Regions.label(node)+' · Bleib in Reichweite',2.2);if(result.started)Score.cue('select');return
 }
 if(!q)return;
 if(q.type==='relay'){
  if(Supply.activate(world,p,loot)){say('Verbindung läuft · Im Kreis bleiben');Score.cue('build')}
  else say('Energiezelle aus einem Rucksack holen');
  return
 }
 opened=q;
 lootSelection={metal:0,food:0,cell:0};
 for(const k of ['cell','food','metal'])for(let i=0;i<(q[k]||0);i++){
  if(!Inventory.canAdd(loot,{...lootSelection,[k]:lootSelection[k]+1},world.inventory))break;lootSelection[k]++
 }
 $('spoils').style.setProperty?.('--loot',Supply.colors[q.tier]);
 $('rank').textContent=Supply.ranks[q.tier];
 $('source').textContent=q.type==='pack'?'Gegner-Rucksack':'Vorratskiste';
 renderLoot();engine.go('loot');Score.cue('select')
}
function renderLoot(message=''){
 const q=opened;if(!q)return;
 const projected=Inventory.projected(loot,lootSelection),lim=world.inventory,fit=Inventory.fits(projected,lim),has=Object.values(lootSelection).some(Boolean);
 $('finds').textContent='Rucksack: '+Progress.weight(projected).toFixed(1)+' / '+lim.kg.toFixed(1)+' kg · '+Inventory.usedSlots(projected)+' / '+lim.slots+' Plätze';
 for(const [i,k] of ['metal','food','cell'].entries()){
  $('findItem'+i).textContent=Inventory.labels[k]+'  '+lootSelection[k]+'/'+q[k];
  $('findMinus'+i).disabled=lootSelection[k]===0;$('findPlus'+i).disabled=lootSelection[k]>=q[k]||!Inventory.canAdd(loot,{...lootSelection,[k]:lootSelection[k]+1},lim)
 }
 const [name,detail]=Supply.gear[q.mod],extra=Inventory.extraKey[q.mod];
 $('extraArt').src='./items/'+extra+'.webp';$('extraCard').hidden=q.modUsed;
 $('effect').textContent=q.modUsed?'Extra bereits entnommen':name+' · '+detail;
 $('equip').hidden=q.modUsed;$('scrap').hidden=q.modUsed;
 $('equip').textContent='Nutzen + Auswahl';$('scrap').textContent='Einpacken + Auswahl';
 $('equip').disabled=!fit;$('scrap').disabled=!Inventory.canAdd(loot,{...lootSelection,[extra]:1},lim);
 const all={metal:q.metal,food:q.food,cell:q.cell};if(!q.modUsed)all[extra]=1;
 $('takeAll').disabled=!Object.values(all).some(Boolean)||!Inventory.canAdd(loot,all,lim);
 $('takeOnly').disabled=!fit||!has;$('lootNotice').textContent=message||(!fit?'Rucksack voll':'Tippe einen Stapel zur Auswahl an.');
}
for(const [i,k] of ['metal','food','cell'].entries()){
 $('findItem'+i).onclick=()=>{if(engine.id!=='loot'||!opened)return;if(lootSelection[k])lootSelection[k]=0;else while(lootSelection[k]<opened[k]&&Inventory.canAdd(loot,{...lootSelection,[k]:lootSelection[k]+1},world.inventory))lootSelection[k]++;renderLoot()};
 $('findMinus'+i).onclick=()=>{if(engine.id==='loot'&&lootSelection[k]>0){lootSelection[k]--;renderLoot()}};
 $('findPlus'+i).onclick=()=>{if(engine.id==='loot'&&opened&&lootSelection[k]<opened[k]&&Inventory.canAdd(loot,{...lootSelection,[k]:lootSelection[k]+1},world.inventory)){lootSelection[k]++;renderLoot()}};
}
function finish(choice){
 if(engine.id!=='loot')return;
 if(!choice){opened=null;engine.go('game');return}
 const result=Supply.selected(world,p,loot,s.level,opened,choice,lootSelection);
 if(result.error){renderLoot(result.error);return}
 opened=null;engine.go('game');Score.cue('supply');
 say(Object.entries(result.gain).filter(([,v])=>v).map(([k,v])=>'+'+v+' '+Inventory.labels[k]).concat(result.mod?[Supply.gear[result.mod][0]]:[]).join(' · ')||'Vorrat aufgenommen',2.15)
}
function loadGun(){if(engine.id!=='game')return;if(Combat.reload(gun))Score.cue('reload');else if(gun.reserve===0)say('Keine Reservemunition')}
$('reload').onclick=loadGun;$('interact').onclick=interact;
$('takeOnly').onclick=()=>finish('take');$('equip').onclick=()=>finish('use');$('scrap').onclick=()=>finish('carry');$('takeAll').onclick=()=>{if(engine.id!=='loot'||!opened||$('takeAll').disabled)return;lootSelection={metal:opened.metal,food:opened.food,cell:opened.cell};finish(opened.modUsed?'take':'carry')};$('dismiss').onclick=()=>finish(null);
function releaseStick(){stickId=null;joy=[0,0];$('knob').style.transform='none'}
function releaseFire(){fireId=null;aimStick=null;origin=null;$('aimdot').hidden=true;$('fire').classList.remove('active')}
function releaseAll(){keys={};releaseStick();releaseFire();if(p)p.vx=p.vy=0;if(inside)inside.player.vx=inside.player.vy=0;sprintOn=false;$('sprint').classList.remove('active')}
function pause(value){
  if(engine.id==='title'||engine.id==='help')return;
  engine.go(value?'pause':inBunker?'bunker':'game')
}
function showInfo(help){
 $('heading').textContent=help?'So spielst du':inBunker?'Bunker pausiert':'Expedition pausiert';
 $('resume').textContent=help?'Zurück':'Weiterspielen';
 $('home').hidden=help;
 $('account').textContent='Bunker '+s.level+' · '+s.runs+' Expeditionen gesichert · Lager mit '+s.metal+' Metall und '+s.food+' Nahrung.';
 $('next').textContent=s.level<7?'Nächster Ausbau für '+(Hardship.costLevel(s.level))+' Metall · '+Wing.names[s.level+1]:'Maximalstufe · Notrettung einmal pro Expedition';
 if(!$('storage').textContent)$('storage').textContent='Lager und Ausbau bleiben auf diesem Gerät. Beim Neuladen endet die laufende Expedition.'
}
engine.onChange=id=>{
 releaseAll();paused=id!=='game'&&id!=='bunker';
 $('salvagePanel').hidden=id!=='salvage';$('inventoryPanel').hidden=id!=='inventory';$('fortPanel').hidden=id!=='fortPanel';$('spoils').hidden=id!=='loot';$('shelterPanel').hidden=id!=='bunkerPanel';$('labPanel').hidden=id!=='lab';$('atlasPanel').hidden=id!=='atlas';$('encounterPanel').hidden=id!=='encounter';
 Score.change(id==='game'?'field':id==='title'?'menu':(id==='bunker'||id==='bunkerPanel')?'bunker':'low');
 $('start').hidden=id!=='title';$('session').hidden=paused;
 for(const id of ['fire','reload','med','eat','sprint','weaponHud','staminaTrack','hungerTrack'])$(id).hidden=inBunker;
 $('overlay').hidden=id!=='pause'&&id!=='help';
 if(id==='pause'||id==='help')showInfo(id==='help');
 if(id==='title')$('play').setAttribute?.('aria-label',started?'Fortsetzen':'Spielen')
};
$('extract').onclick=secure;$('upgrade').onclick=upgrade;$('med').onclick=heal;$('eat').onclick=eat;
$('play').onclick=()=>{Score.unlock();Score.cue('select');engine.go(inBunker?'bunker':'game')};
$('about').onclick=()=>engine.go('help');
$('home').onclick=()=>engine.go('title');
$('pause').onclick=()=>pause(true);
$('resume').onclick=()=>engine.go(engine.id==='help'?'title':inBunker?'bunker':'game');
const loseFocus=()=>{if(engine.id==='game'||engine.id==='bunker')pause(true);engine.resetTime()};
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){
  if(engine.id==='salvage')closeSalvage();else if(engine.id==='fortPanel')closeFort();else if(engine.id==='lab'||engine.id==='atlas')closeCommand();else if(engine.id==='bunkerPanel')closeInterior();else if(engine.id==='loot')finish(null);else if(engine.id==='inventory')closeInventory();else if(engine.id==='encounter')closeEncounter();else if(engine.id==='help')engine.go('title');
  else pause(!paused);
  return
 }
 if(engine.id==='title'&&e.code==='Enter'&&!e.repeat&&e.target?.tagName!=='BUTTON'){
  e.preventDefault();engine.go(inBunker?'bunker':'game');return
 }
 if(paused)return;
 if(e.code==='Space')e.preventDefault();
 keys[e.code]=true;if(e.repeat)return;
 if(e.code==='KeyF')interact();if(e.code==='KeyR')loadGun();if(e.code==='Space')fire();if(e.code==='KeyE')secure();if(e.code==='KeyB')upgrade();if(e.code==='KeyH')heal();if(e.code==='KeyJ')eat();if(e.code==='KeyG')enterBunker();if(e.code==='KeyM')openAtlas();if(e.code==='KeyT')openLab();if(e.code==='KeyQ')switchGun();if(e.code==='KeyV')openFort();if(e.code==='KeyI')openInventory()
});
window.addEventListener('keyup',e=>delete keys[e.code]);
function steer(e){
  if(e.pointerId!==stickId)return;
  const r=$('stick').getBoundingClientRect(),a=r.width*.29,x=(e.clientX-r.left-r.width/2)/a,y=(e.clientY-r.top-r.height/2)/a,d=Math.max(1,Math.hypot(x,y));
  joy=Math.hypot(x,y)<.12?[0,0]:[x/d,y/d];
  $('knob').style.transform='translate('+joy[0]*a+'px,'+joy[1]*a+'px)'
}
$('stick').onpointerdown=e=>{if(paused||stickId!==null)return;stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);steer(e)};
$('stick').onpointermove=steer;
$('fire').onpointerdown=e=>{
 if(engine.id!=='game'||fireId!==null)return;
 fireId=e.pointerId;origin={x:e.clientX,y:e.clientY};
 e.currentTarget.setPointerCapture(fireId);$('fire').classList.add('active');fire()
};
$('fire').onpointermove=e=>{
 if(e.pointerId!==fireId||!origin)return;
 let x=e.clientX-origin.x,y=e.clientY-origin.y,r=Math.hypot(x,y);
 aimStick=r>9?{x:x/r,y:y/r}:null;
 $('aimdot').hidden=!aimStick;
 if(aimStick)$('aimdot').style.transform='translate('+24*x/r+'px,'+24*y/r+'px)'
};
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  for(const id of ['stick','fire'])$(id).addEventListener(type,e=>{
    if(e.pointerId===stickId)releaseStick();
    if(e.pointerId===fireId)releaseFire()
  })
}
function openInventory(){
 if(engine.id!=='game'&&engine.id!=='bunker'||Fortify.active(world))return;
 bagPending=null;engine.go('inventory');renderInventory()
}
function closeInventory(){if(engine.id!=='inventory')return;bagPending=null;engine.go(inBunker?'bunker':'game')}
function renderInventory(){
 const lim=world.inventory,used=Inventory.usedSlots(loot),weight=Progress.weight(loot);
 $('inventorySummary').textContent=weight.toFixed(1)+' / '+lim.kg.toFixed(1)+' kg · '+used+' / '+lim.slots+' Stapelplätze';
 const armor=p.kit.equipped.armor;
 $('inventoryKit').textContent=armor?Inventory.items[armor].name+' · Zustand '+p.kit.owned[armor]+'%':'Keine dauerhafte Rüstung ausgerüstet';
 for(const [i,k] of Inventory.resources.entries()){
  const amount=loot[k]||0;$('bagItem'+i).textContent=Inventory.labels[k]+' ×'+amount;
  $('bagCard'+i).hidden=Inventory.extras.includes(k)&&!amount;
  $('bagUse'+i).hidden=!Inventory.extras.includes(k);$('bagUse'+i).disabled=!amount||(k==='extraKit'&&p.hp>=100+BZ.armor(s.level));
  $('bagDrop'+i).disabled=!amount;$('bagDrop'+i).textContent=bagPending===k?'Verwerfen bestätigen':'Verwerfen';
 }
 for(const [i,id] of Inventory.ids.entries()){
  const def=Inventory.items[id],owned=Object.hasOwn(p.kit.owned,id),equipped=p.kit.equipped[def.slot]===id;
  $('bagGearLabel'+i).textContent=def.name+' · '+(equipped?'Ablegen':owned?'Anlegen':'Nicht vorhanden');
  $('bagGear'+i).disabled=!owned||(!inBunker&&!BZ.atHome(p))
 }
 $('inventoryNotice').textContent=bagPending?'Verwerfen zerstört bis zu '+Inventory.stack[bagPending]+' Einheiten. Erneut drücken zum Bestätigen.':'Rohstoffe erst am Bunker sichern. Ausrüstung im Labor herstellen.';
}
$('bagOpen').onclick=openInventory;$('inventoryClose').onclick=closeInventory;
for(const [i,k] of Inventory.resources.entries()){$('bagUse'+i).onclick=()=>{if(engine.id==='inventory'&&Inventory.useExtra(p,loot,k,s.level)){bagPending=null;Score.cue('supply');renderInventory()}};
 $('bagDrop'+i).onclick=()=>{
 if(engine.id!=='inventory'||!loot[k])return;
 if(bagPending===k){const n=Math.min(loot[k],Inventory.stack[k]);loot[k]-=n;if(Inventory.extras.includes(k))loot.bankExtras[k]=Math.max(0,(loot.bankExtras[k]||0)-n);bagPending=null}else bagPending=k;
 renderInventory()
};}
for(const [i,id] of Inventory.ids.entries())$('bagGear'+i).onclick=()=>{
 if(engine.id!=='inventory'||(!inBunker&&!BZ.atHome(p))||Fortify.locked(world))return;
 const result=Inventory.change({...s,equipment:Inventory.clone(p.kit)},'equip',id);if(!result.next)return;
 const kit=Inventory.get(result.next);if(!Inventory.fits(loot,Inventory.capacity(result.next,kit,Living.perks(s).weight))){$('inventoryNotice').textContent='Rucksack zu voll';return}
 if(commit(result.next,true)){p.kit=Inventory.clone(kit);refreshKit();bagPending=null;renderInventory()}
};
function resourceText(v){return (v.fiber||0)+' F · '+(v.parts||0)+' B · '+(v.data||0)+' D'}
function carrying(){return !!(loot.metal||loot.food||loot.fiber||loot.parts||loot.data||loot.cell||Inventory.extras.some(k=>loot[k])||Living.pending(world)||Hardship.pending(world))}
function switchGun(){
 if(engine.id!=='game')return;
 const v=Progress.get(s);if(v.equip==='pistol')return;
 const id=gun.id==='pistol'?v.equip:'pistol';gun=guns[id]||(guns[id]=Combat.make(id,Progress.hasTech(v,'ammo')));refreshKit();gun.delay=Math.max(.16,gun.delay);releaseFire();
 Score.cue('select');say(Combat.profile(gun).name,1)
}
$('weaponSwap').onclick=switchGun;
$('sprint').onclick=()=>{if(engine.id!=='game')return;sprintOn=!sprintOn;if(p.stamina<1)sprintOn=false;if(sprintOn)$('sprint').classList.add('active');else $('sprint').classList.remove('active')};
function contractObjective(){const c=world.contract;if(c.done)return 'Auftrag sichern';const q=Regions.marker(world);return q?c.name+' · '+(c.index+1)+'/'+c.steps.length+' · '+q.name:''}
function hud(){
 const at=BZ.atHome(p),max=100+BZ.armor(s.level),raid=world.fort?.raid,door=Fortify.nearestDoor(world,p);
 $('bar').style.width=p.hp/max*100+'%';$('bar').style.background=p.hp<35?'#ff7559':'#77ead1';
 const rescue=Shelter.nearRescue(world,p),raw=rescue?null:Supply.nearest(world,p,s.level),relay=world.relay;
 const nearNode=rescue?null:Regions.nearest(world,p),meeting=rescue?null:Living.nearest(world,p),social=meeting&&(!raw||BZ.dist(p,meeting)<BZ.dist(p,raw))&&(!nearNode||BZ.dist(p,meeting)<BZ.dist(p,nearNode))?meeting:null;
 const node=!social&&nearNode&&(!raw||BZ.dist(p,nearNode)+.18<BZ.dist(p,raw))?nearNode:null,q=node||social?null:raw;
 const work=world.work,profile=Combat.profile(gun),v=Progress.get(s);
 const charging=relay.phase==='charging',inside=BZ.dist(p,relay)<=2.6;
 const condition=Living.conditions(world.life),event=Living.marker(world);
 const objective=work?Regions.label(work.node)+' · '+Math.max(.1,work.duration-work.elapsed).toFixed(1)+' s':world.rescue?(world.rescue.found?'Ivo zum Bunker bringen':'Ivo am Notsignal finden'):event?Living.label(event)+' · '+Math.ceil(event.left)+' s':world.contract.tracked?contractObjective():charging?(inside?'Halten · '+Math.ceil((relay.required||8)-relay.time)+' s':'Zurück in den Kreis'):world.gold?'Goldene Kiste öffnen':relay.phase==='claimed'?'Beute sichern':loot.cell?'Funkmast aktivieren':world.items.some(i=>i.type==='pack')?'Rucksack durchsuchen':'Energiezelle bergen';
 const fields={health:Math.ceil(p.hp)+'/'+max+' LP · STUFE '+s.level,metal:loot.metal,food:loot.food,bank:s.metal,
  zone:Progress.regions[world.region].name+' · '+(at?'Bunker':'Basis '+Math.round(BZ.dist(p,BZ.home)*4)+' m'),
  goal:at?(world.rescue?.found?'Ivo sichern':carrying()||world.contract.done?'Beute sichern':s.level<7&&s.metal>=Hardship.costLevel(s.level)?'Ausbau bereit':objective):objective,
  reload:gun.reload?'Lädt '+gun.reload.toFixed(1)+' s':gun.ammo+' / '+(gun.reserve===null?'∞':gun.reserve),
  buffs:[loot.shield?'S '+Math.ceil(loot.shield):'',loot.ammo?'×2 · '+loot.ammo:'',loot.speed?'Turbo '+loot.speed:''].filter(Boolean).join('  '),
  interact:rescue?'Ivo helfen · 1 Nahrung':social?(social.lifeType==='event'?'Funksignal · ':'Sprechen · ')+Living.label(social):work?'Berge…':node?(node.nodeType==='contract'?'Aktivieren':'Bergen · '+Regions.label(node)):!q?'':q.type==='relay'?'Aktivieren':q.type==='pack'?'Durchsuchen':Supply.ranks[q.tier]+' · Öffnen',
  upgrade:(s.level===1?'Drohne':'Ausbau')+' · '+Hardship.costLevel(s.level)};
 $('interact').hidden=!q&&!rescue&&!node&&!work&&!social;
 $('worldClock').textContent=condition.time+' · '+condition.weatherLabel+(gun.threat>0?' · ALARM':''); $('worldClock').style.color=condition.night>.55?'#aabfff':'#fad69a';
 $('radioHud').textContent=world.life.event&&!world.life.event.done?'Funk: '+Living.label(world.life.event)+' · '+Math.ceil(world.life.event.left)+' s':'';
 $('materials').textContent=resourceText(loot)+' · '+Progress.weight(loot).toFixed(0)+'/'+world.inventory.kg.toFixed(0)+' kg';$('bagOpen').textContent='Inventar '+Inventory.usedSlots(loot)+'/'+world.inventory.slots;$('bagOpen').hidden=!!raid;const armor=p.kit.equipped.armor;$('weaponHud').textContent=profile.name+(armor?' · Rüstung '+p.kit.owned[armor]+'%':'');
 $('weaponSwap').hidden=v.equip==='pistol';$('openLab').hidden=!at;
 $('staminaFill').style.width=(p.stamina/p.maxStamina*100)+'%';
 $('hungerFill').style.width=p.hunger+'%';$('hungerLabel').textContent='Hunger '+Math.floor(100-p.hunger)+'%'+(p.treatment?' · Verband '+p.treatment.toFixed(1)+' s':'');$('hungerFill').style.background=p.hunger<25?'#fa8064':'#84b88a';
 $('metalLabel').textContent='Metall';$('foodLabel').textContent='Nahrung';$('bankLabel').textContent='Lager';
 $('interact').style.borderColor=social?'#90dfbd':node?(node.nodeType==='contract'?'#d8a2ff':Regions.nodeInfo[node.nodeType].color):q?Supply.colors[q.tier]||'#74f9db':'';
 $('reload').style.color=gun.ammo<=3?'#ff955e':'#fff';
 for(let id in fields)if($(id).textContent!==String(fields[id]))$(id).textContent=fields[id];
 $('base').hidden=!at||!!q||rescue||!!node||!!social;$('upgrade').hidden=s.level>=7;
 $('fortOpen').hidden=!at||world.region!=='north'||!!raid;
 if(door){$('interact').hidden=false;$('interact').textContent=door.open?'Tor schließen':'Tor öffnen';$('interact').style.borderColor='#9fd9df'}
 if(raid){
  $('base').hidden=true;$('openLab').hidden=true;$('atlasOpen').hidden=true;$('interact').hidden=!door;
  $('goal').textContent=raid.phase==='warning'?'Angriff in '+Math.max(0,Math.ceil(raid.left))+' s':raid.phase==='between'?'Verstärkung in '+Math.ceil(raid.left)+' s':'Welle '+raid.wave+'/2 · '+world.enemies.filter(e=>e.raid&&e.hp>0).length+' Angreifer · '+Math.ceil(raid.left)+' s';
  $('worldClock').textContent='Bunkerstruktur '+world.fort.state.core+'%';$('radioHud').textContent='VERTEIDIGUNGSALARM';$('worldClock').style.color='#ffa97b'
 }else{
  $('atlasOpen').hidden=false;
  if(world.fort&&!Fortify.locked(world)&&s.runs>=Fortify.get(s).nextRun&&Fortify.get(s).core>0)$('radioHud').textContent=world.fort.warning>0?'Angriffswarnung · '+Math.ceil(world.fort.warning)+' s':'Angriff erwartet dich am Bunker'
 }
 if(t>expire&&$('msg').textContent)$('msg').textContent=''
}
function simulate(dt){
 if(engine.id!=='game')return;
 t+=dt;hit=Math.max(0,hit-dt);
 const warningState=Fortify.warning(world,s,dt);
 if(warningState?.save)commit(warningSnapshot(s));
 if(warningState?.seconds===0&&BZ.atHome(p))startRaid(true);
 p.stagger=Math.max(0,(p.stagger||0)-dt);const raid=Fortify.active(world);
 const livingNotice=raid?null:Living.step(world,p,dt);if(livingNotice){say(livingNotice,4);Score.cue('radio')}
 const condition=Living.conditions(world.life);Score.weather?.(condition.weather);
 if(beam&&beam.until<t)beam=null;
 const x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),
 y=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 const kit=Inventory.stats(p.kit),weight=Progress.weight(loot)+kit.mass,excess=Math.max(0,Progress.weight(loot)-world.inventory.kg);
 const sprint=(sprintOn||keys.ShiftLeft||keys.ShiftRight)&&p.stamina>0&&!p.stagger&&(x||y)&&!keys.Space&&fireId===null;
 if(sprint){p.stamina=Math.max(0,p.stamina-dt*(24+Math.min(18,excess*.3))*condition.sprint);if(p.stamina===0){sprintOn=false;$('sprint').classList.remove('active')}}
 else p.stamina=Math.min(p.maxStamina,p.stamina+dt*(p.hunger<25?7:15));
 const moved=Shelter.motion(p,x,y,dt,(actor,dx,dy)=>Fortify.movePlayer(actor,dx,dy,world),(sprint?4.7:3)*kit.speed*(1-Math.min(.12,weight*.0025))*Math.max(.62,1-excess*.012)*(p.hunger===0?.83:1)*(p.hp<30?.80:1)*(p.stagger?.52:1)*(gun.reload>0?.78:fireId!==null||keys.Space||gun.delay>0?.69:1));foot+=moved;
 if(!BZ.atHome(p)||raid){p.hunger=Math.max(0,p.hunger-dt*(sprint?.60:.29));if(!p.hunger)p.hp-=dt*.9}
 if(!raid)Hardship.advance(world,p,dt,moved>.002||gun.threat>0);
 if(raid){simulateRaid(dt,moved);return}

 if(t-lastReveal>.22){Regions.reveal(world,p,Progress.hasTech(Progress.get(s),'optics'),condition.reveal);lastReveal=t}
 const result=Regions.advance(world,p,loot,dt,guns);if(result){say(result.message,3);if(result.complete)Score.cue('supply')}
 Shelter.escort(world,p,dt);
 if(foot>.955){Score.cue('step');foot=0}
 if(!beam&&Math.hypot(p.vx,p.vy)>.055)dir=Math.atan2(p.vx+p.vy,p.vx-p.vy);
 for(const g of Object.values(guns))Combat.step(g,p,world,dt,g===gun?Score.cue:()=>{});
 gun.aim=Combat.aim(p,world,aimStick,gun);
 if(aimStick)dir=Math.atan2(aimStick.y,aimStick.x);
 if(keys.Space||fireId!==null)fire();
 if(Combat.enemies(gun,p,world,loot,dt,Score.cue))hit=.34;
 if(world.relay.blast)world.relay.blast.left-=dt;
 const warning=Supply.pulse(world,p,loot,dt);
 if(warning==='warn'){Score.cue('warn');say('Roter Kreis · Ausweichen!',1.26)}
 if(warning==='hurt'){hit=.35;Score.cue('hurt')}
 if(warning==='evade')say('Ausgewichen',.6);wearSave();
 if(world.relay.phase==='charging'&&!world.relay.reinforced&&world.relay.time>=(world.relay.required||8)/2-.02&&BZ.dist(p,world.relay)<=2.6)say('Verstärkung im Anmarsch',1.2);
 if(Supply.charge(world,p,dt)){Score.cue('build');say('Signal bestätigt · Goldene Kiste bereit')}
 Score.change(gun.threat||world.relay.phase==='charging'?'danger':'field');
 treat(dt);
 if(p.hp<=0){
  if(s.level>=7&&drone?.save){
   drone.save=false;Object.assign(p,BZ.home,{hp:45,vx:0,vy:0});
   if(world.rescue?.found){world.rescue.found=false;world.rescue.x=12.45;world.rescue.y=5.55;world.rescue.trail=[];}
   drone.x=p.x;drone.y=p.y;drone.shot=null;drone.pick=null;beam=null;hit=0;
   say('Notrettung · Beute jetzt sichern!',4)
  }else{commit(Hardship.loss(s));seed++;reset();say('Gefallen · Beute verloren. Lager sicher.',3)}
  return
 }
 const lastShot=drone?.shot;
 Wing.advance(drone,s.level,p,world,dt,t);
 if(drone?.shot&&drone.shot!==lastShot)Score.cue('drone')
}
function simulateRaid(dt,moved){
 if(world.fort.raid.phase!=='done'){
  if(foot>.88){Score.cue('step');foot=0}
  if(!beam&&Math.hypot(p.vx,p.vy)>.055)dir=Math.atan2(p.vx+p.vy,p.vx-p.vy);
  for(const g of Object.values(guns))Combat.step(g,p,world,dt,g===gun?Score.cue:()=>{});
  gun.aim=Combat.aim(p,world,aimStick,gun);if(aimStick)dir=Math.atan2(aimStick.y,aimStick.x);
  if(keys.Space||fireId!==null)fire();
  const before=p.hp,result=Fortify.advance(world,s,p,loot,dt,Score.cue);
  if(p.hp<before)hit=.34;wearSave();
  const raid=world.fort.raid;
  if(raid.damage!==(raid.savedDamage||0)){
   if(commit({...s,fortify:Fortify.snapshot(world.fort.state)}))raid.savedDamage=raid.damage
  }
  if(result?.notice)say(result.notice,4);
  Wing.advance(drone,s.level,p,world,dt,t);treat(dt);Score.change('danger')
 }
 const r=world.fort.raid;if(r.phase!=='done')return;
 const dead=p.hp<=0,next=Fortify.finish(dead?Hardship.loss(s):s,world,r.success&&!dead);
 if(!commit(next))return;
 world.enemies=world.enemies.filter(e=>!e.raid);world.fort.raid=null;
 Fortify.sync(world,s);
 if(dead){seed++;reset()}
 say(r.success&&!dead?'Angriff abgewehrt · Belohnung gesichert':'Bunker beschädigt · Reparaturen erforderlich',5);Score.cue(r.success?'secure':'hurt')
}
function renderGame(){
 drawScene({p,world,level:s.level,t,beam,hit,dir,walk:Math.hypot(p.vx,p.vy)>.055,drone,buildTime,gun:{...gun,bullets:Object.values(guns).flatMap(g=>g.bullets),impacts:Object.values(guns).flatMap(g=>g.impacts)},loot,manual:!!aimStick})
}
function tick(dt){
 if(paused)return;
 engine.viewport(innerWidth,innerHeight,devicePixelRatio);
 if(inBunker){simulateInside(dt);hudInterior();drawShelter(inside,Shelter.get(s),Fortify.get(s).core)}else{simulate(dt);hud();renderGame()}
}
// The surface expedition freezes while underground. Only permanent base actions write the save.
function enterBunker(){
 if(engine.id!=='game'||!BZ.atHome(p)||Fortify.locked(world))return;
 if(world.fort?.warning<=0&&Fortify.available(s,world,p)){startRaid(true);return}
 if(!Shelter.valid(s.shelter)&&!commit({...s,shelter:Shelter.fresh()}))return;
 inBunker=true;inside=Shelter.create(Shelter.get(s));engine.go('bunker');Score.cue('hatch');
 say('Bunker · Sprich mit Mara oder baue Räume.',3)
}
function leaveBunker(){
 inBunker=false;inside=null;Fortify.sync(world,s);engine.go('game');Score.cue('hatch');say(Progress.regions[world.region].name+' · Expedition fortsetzen',2)
}
$('enterBunker').onclick=enterBunker;
function simulateInside(dt){
 if(engine.id!=='bunker')return;
 t+=dt;
 const x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),
 y=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 const old={...inside.player};Shelter.advance(inside,Shelter.get(s),x,y,dt);
 bunkerFoot+=BZ.dist(old,inside.player);
 if(bunkerFoot>.8){bunkerFoot=0;Score.cue('step')}
}
function hudInterior(){
 const h=Shelter.get(s),a=Shelter.stats(h,Fortify.get(s).core),q=Shelter.nearby(inside,h),max=100+BZ.armor(s.level);
 const status={health:Math.ceil(p.hp)+'/'+max+' LP · MORAL '+h.morale+'%',metal:s.metal,food:s.food,bank:a.people,
  zone:'Bunker · E'+(inside.floor+1)+' · '+Shelter.floors[inside.floor],goal:'Strom '+a.used+'/'+a.power+' · '+(h.mission==='search'?'Ivo finden':h.mission==='complete'?'Gemeinschaft versorgen':'Mara hat einen Auftrag'),
  buffs:'Ertrag: +'+a.food+' N · +'+a.metal+' M / Rückkehr',
  interact:!q?'':q.kind==='npc'?'Sprechen · '+(q.id?'Ivo':'Mara'):q.kind==='exit'?'Nordwald betreten':q.kind==='recycler'?'Recyceln':q.kind==='terminal'?'Versorgungsbericht':q.kind==='stairs'?(inside.floor?'Ebene 1':h.expanded?'Ebene 2':'Tiefsektor öffnen'):h.rooms[q.slot]?'Raum verwalten':'Raum bauen'};
 $('bar').style.width=p.hp/max*100+'%';$('bar').style.background='#77ead1';
 for(const id in status)if($(id).textContent!==String(status[id]))$(id).textContent=status[id];
 $('metalLabel').textContent='Metall';$('foodLabel').textContent='Nahrung';$('bankLabel').textContent='Bewohner';
 $('worldClock').textContent='Unter Tage';$('hungerLabel').textContent='';$('radioHud').textContent='';$('materials').textContent=resourceText(Progress.get(s).stock);$('openLab').hidden=false;$('weaponSwap').hidden=true;
 $('fortOpen').hidden=true;$('bagOpen').hidden=false;$('atlasOpen').hidden=false;$('interact').hidden=!q;$('interact').style.borderColor='#76dec9';$('base').hidden=true;
 if(t>expire&&$('msg').textContent)$('msg').textContent=''
}
function useInterior(){
 const h=Shelter.get(s),q=Shelter.nearby(inside,h);if(!q)return;
 if(q.kind==='exit')return leaveBunker();
 if(q.kind==='recycler')return openSalvage('recycle');
 if(q.kind==='stairs'&&(inside.floor||h.expanded)){
  inside=Shelter.create(h,inside.floor?0:1);inside.player.x=10;inside.player.y=6.25;
  Score.cue('hatch');hudInterior();return
 }
 panelTarget=q;showInteriorPanel();engine.go('bunkerPanel');Score.cue('select')
}
function closeInterior(){
 if(engine.id!=='bunkerPanel')return;
 panelTarget=null;panelActions=[];engine.go('bunker')
}
$('shelterClose').onclick=closeInterior;
function showInteriorPanel(){
 const h=Shelter.get(s),st=Shelter.stats(h,Fortify.get(s).core),q=panelTarget;
 if(!q)return;
 let heading='',detail='',tag='BUNKER · E'+(inside.floor+1),actions=[];
 const a=(label,action,slot,type,disabled=false)=>actions.push({label,action,slot,type,disabled});
 if(q.kind==='slot'){
  const r=h.rooms[q.slot];
  if(!r){
   heading='Bauplatz '+(q.slot+1);detail='Wähle die Funktion dieses Raums. Strom wird nach Platznummer verteilt. Lager: '+s.metal+' Metall · '+st.used+'/'+st.power+' Strom.';
   for(const type of Shelter.ids){const def=Shelter.types[type];a(def.name+' · '+def.cost+' M · '+(def.draw?def.draw+' Strom':'+4 Strom')+'\n'+def.desc,'build',q.slot,type,s.metal<def.cost)}
  }else{
   const def=Shelter.types[r.type],cost=def.cost+4;
   heading=def.name+' · Stufe '+r.level;
   detail=def.desc+'\n'+(st.online[q.slot]?'In Betrieb':'Nicht versorgt')+' · '+st.used+'/'+st.power+' Strom im Bunker. Lager: '+s.metal+' Metall.';
   if(r.level===1)a('Erweitern · '+cost+' Metall','upgrade',q.slot,null,s.metal<cost);
   a('Demontieren · +'+(Math.floor(def.cost/2)+(r.level===2?Math.floor(cost/2):0))+' Metall','remove',q.slot)
  }
 }else if(q.kind==='stairs'){
  heading='Tiefsektor versiegelt';detail='Öffne eine zweite begehbare Etage mit drei neuen Bauplätzen. Kosten: '+Shelter.costFloor+' Metall. Lager: '+s.metal+'.';
  a('Etage öffnen · '+Shelter.costFloor+' Metall','expand',null,null,s.metal<Shelter.costFloor)
 }else if(q.kind==='terminal'){
  heading='Versorgungsbericht';
  detail='Strom: '+st.used+' / '+st.power+' · Moral: '+h.morale+'% · Bewohner: '+st.people+'\nErtrag pro Rückkehr: '+st.food+' Nahrung und '+st.metal+' Metall. Schutz bei Neustart: '+st.shield+'.\nDie Bewohner benötigen je 1 Nahrung pro gesicherter Expedition.';
 }else if(q.kind==='npc'){
  tag=q.id?'IVO · TECHNIK':'MARA · VERSORGUNG';heading=q.id?'Ivo':'Mara';
  if(h.mission==='available'){
   detail='„Ein Techniker hat sich draußen versteckt. Sein Notsignal kommt aus dem alten Waldkorridor. Bring ihm eine Ration Nahrung und begleite ihn zurück. Wir brauchen jeden Menschen.“';
   a('Suchauftrag annehmen','accept')
  }else if(h.mission==='search')detail=world.rescue?.found?'„Ivo ist bei dir. Geh hinaus und sichere ihn am Eingang.“':'„Sein Marker ist türkis. Nimm eine Ration mit und bring Ivo heim.“';
  else{
   detail=q.id?'„Danke, dass du mich zurückgebracht hast. Ich helfe ab jetzt im Bunker. Stell sicher, dass wir für alle Räume genug Strom haben.“':'„Wir sind jetzt zu zweit. Unsere Vorräte reichen nicht ewig. Bring vier Nahrung aus dem Lager zur Küche; ich gebe dir drei Metall aus dem Ersatzteillager.“';
   if(h.requestDay!==h.day)a('Vorratsauftrag · 4 Nahrung → 3 Metall','request',null,null,s.food<4);
   else detail+='\nDie heutige Lieferung ist erledigt.';
   if(h.last)detail+='\nLetzte Rückkehr: +'+h.last.food+' Nahrung, +'+h.last.metal+' Metall; '+h.last.fed+'/'+h.last.people+' Bewohner versorgt.';
  }
 }
 $('shelterTag').textContent=tag;$('shelterHeading').textContent=heading;$('shelterDetail').textContent=detail;$('shelterError').textContent='';
 $('marketOpen').hidden=q.kind!=='npc'||q.id!==0;
 panelActions=actions;
 for(let i=0;i<5;i++){
  const el=$('roomChoice'+i),item=actions[i];el.hidden=!item;el.disabled=!!item?.disabled;el.textContent=item?.label||''
 }
}
function roomAction(i){
 if(engine.id!=='bunkerPanel')return;
 const a=panelActions[i];if(!a||a.disabled)return;
 const result=Shelter.change(s,a.action,a.slot,a.type);
 if(!result.next){$('shelterError').textContent=result.error;return}
 if(!commit(result.next)){$('shelterError').textContent='Speichern fehlgeschlagen. Keine Änderung.';return}
 if(world.region==='north')Shelter.prepareRescue(world,Shelter.get(s));
 // A player can stand on an empty construction pad. Never trap them inside a new collider.
 if(a.action==='build'){
  const c=Shelter.slots[a.slot%3],p=inside.player;
  if(!Shelter.free(p,Shelter.obstacles(Shelter.get(s),inside.floor))){p.x=c.x;p.y=c.y+1.42}
 }
 Score.cue('build');closeInterior();say(result.notice,3)
}
for(let i=0;i<5;i++)$('roomChoice'+i).onclick=()=>roomAction(i);
// Research and equipment are only accessible in the protected area.
const marketKeys=Object.keys(Inventory.market);
function openSalvage(mode){
 if(!inBunker||Fortify.locked(world))return;
 if(mode==='recycle'&&(engine.id!=='bunker'||Shelter.nearby(inside,Shelter.get(s))?.kind!=='recycler'))return;
 if(mode==='market'&&(engine.id!=='bunkerPanel'||panelTarget?.kind!=='npc'||panelTarget.id!==0))return;
 salvageMode=mode;salvagePending=null;engine.go('salvage');renderSalvage()
}
function closeSalvage(){if(engine.id==='salvage'){panelTarget=null;panelActions=[];engine.go('bunker')}}
$('salvageClose').onclick=closeSalvage;$('marketOpen').onclick=()=>openSalvage('market');
function renderSalvage(message=''){
 const stash=Inventory.stash(s),stock=Progress.get(s).stock,market=salvageMode==='market';
 $('salvageTitle').textContent=market?'Mara · Handel':'Recyclingstation';
 $('salvageStock').textContent='Lager · '+s.metal+' Metall';
 $('salvageNotice').textContent=message||'Waren aus deinem gesicherten Lager.';
 for(const [i,k] of marketKeys.entries()){
  const value=k==='food'?s.food:Inventory.extras.includes(k)?stash[k]:stock[k],rate=Inventory.rates[k];
  $('tradeCard'+i).hidden=!market&&!rate;
  $('tradeName'+i).textContent=Inventory.labels[k]+' ×'+value;
  $('tradePrice'+i).textContent=(market?'Verkauf / Kauf: '+Inventory.market[k].join(' / '):rate+' pro Stück')+' Metall';
  $('tradeSell'+i).textContent=market?'Verkaufen':'Recyceln';$('tradeSell'+i).disabled=!value||(!market&&!rate);
  $('tradeAll'+i).hidden=!market&&!rate;$('tradeAll'+i).disabled=!value||(!market&&!rate);$('tradeAll'+i).textContent=salvagePending===i?'Bestätigen ×'+value:'Alle ×'+value;
  $('tradeBuy'+i).hidden=!market;$('tradeBuy'+i).textContent='Kaufen';$('tradeBuy'+i).disabled=s.metal<Inventory.market[k][1];
  $('tradePack'+i).hidden=!market||!Inventory.extras.includes(k);$('tradePack'+i).disabled=!value||!Inventory.canAdd(loot,{[k]:1},world.inventory)
 }
}
function salvageAction(i,action){
 if(engine.id!=='salvage'||!inBunker||Fortify.locked(world))return;
 const k=marketKeys[i];if(!k)return;let r,n=1;
 if(action==='all'){if(salvagePending!==i){salvagePending=i;return renderSalvage('Alle '+Inventory.labels[k]+' verarbeiten? Erneut bestätigen.')}n=k==='food'?s.food:Inventory.extras.includes(k)?Inventory.stash(s)[k]:Progress.get(s).stock[k];action='sell'}
 salvagePending=null;
 if(action==='pack'){
  if(salvageMode!=='market'||!Inventory.extras.includes(k)||!Inventory.canAdd(loot,{[k]:1},world.inventory))return;
  const out=Inventory.stash(s);if(!out[k])return;out[k]--;
  if(commit({...s,salvage:{version:1,...out}})){loot[k]=(loot[k]||0)+1;loot.bankExtras[k]=(loot.bankExtras[k]||0)+1;renderSalvage('Im Rucksack')}
  return
 }
 if(salvageMode==='recycle'){if(action!=='sell')return;r=Inventory.recycle(s,k,n)}
 else r=Inventory.trade(s,k,n,action);
 if(!r.next)return renderSalvage(r.error);
 if(commit(r.next)){Score.cue('build');renderSalvage(action==='buy'?'Gekauft · −'+r.amount+' Metall':'Verarbeitet · +'+r.amount+' Metall')}
}
for(const [i,k] of marketKeys.entries()){
 $('tradeAll'+i).onclick=()=>salvageAction(i,'all');$('tradeSell'+i).onclick=()=>salvageAction(i,'sell');$('tradeBuy'+i).onclick=()=>salvageAction(i,'buy');$('tradePack'+i).onclick=()=>salvageAction(i,'pack')
}
function costArt(el,cost){
 el.innerHTML=Object.entries(cost||{}).map(([key,n])=>'<span><img alt="'+Inventory.labels[key]+'" src="./items/'+key+'.webp">'+n+'</span>').join('')
}
function openLab(){
 if(Fortify.locked(world)||engine.id!=='bunker'&&(engine.id!=='game'||!BZ.atHome(p)))return;
 labTab='research';engine.go('lab');renderLab();Score.cue('select')
}
function openAtlas(){
 if(Fortify.locked(world)||engine.id!=='game'&&engine.id!=='bunker')return;
 engine.go('atlas');updateAtlas();Score.cue('select')
}
function closeCommand(){
 if(engine.id!=='lab'&&engine.id!=='atlas')return;
 engine.go(inBunker?'bunker':'game')
}
$('openLab').onclick=openLab;$('labClose').onclick=closeCommand;
$('atlasOpen').onclick=openAtlas;$('atlasClose').onclick=closeCommand;
function updateAtlas(){
 const def=Progress.regions[world.region],c=world.contract;
 $('atlasName').textContent=def.name;
 $('atlasInfo').textContent=def.size*4+' × '+def.size*4+' m · Gefahr '+def.risk+'/3\n'+contractObjective()+'\nVorräte: '+resourceText(loot)+'\nGrün: Bunker/Faser · Orange: Bauteile · Blau: Daten · Violett: Auftrag/Energie · Rot: Gegner\nTürkis/Orange: Fraktionslager · Gelb: Funksignal';
 const l=world.life,condition=Living.conditions(l);
 $('atlasWorld').textContent='Erschöpfte Stellen: '+(world.nodes.filter(q=>q.depleted).length+Object.keys(world.hard.harvested).length)+' · Sicherer Rückweg ist wichtig\n'+condition.time+' · '+condition.weatherLabel+'\nNordwacht: Ruf '+Living.reputation(s,world,'wardens')+' · Händler: Ruf '+Living.reputation(s,world,'nomads')+(l.event&&!l.event.done?'\n'+Living.label(l.event)+' · '+Math.ceil(l.event.left)+' s':'\nKein aktives Funksignal');
 $('trackEvent').hidden=!l.event||l.event.done||!!world.rescue; $('trackEvent').textContent=l.tracked?'Funksignal nicht mehr verfolgen':'Funksignal verfolgen';
 $('trackContract').textContent=c.tracked?'Funkauftrag verfolgen':'Regionsauftrag verfolgen';
 $('trackContract').hidden=!!world.rescue||c.done
}
$('trackContract').onclick=()=>{if(engine.id!=='atlas'||world.rescue)return;world.life.tracked=false;world.contract.tracked=!world.contract.tracked;updateAtlas();Score.cue('select')};
function setLab(tab){if(engine.id!=='lab')return;labTab=tab;renderLab()}
$('trackEvent').onclick=()=>{if(engine.id!=='atlas'||world.rescue||!world.life.event||world.life.event.done)return;world.life.tracked=!world.life.tracked;if(world.life.tracked)world.contract.tracked=false;updateAtlas();Score.cue('radio')};
function openEncounter(q){
 encounter=q;engine.go('encounter');showEncounter();Score.cue('select')
}
function showEncounter(message=''){
 if(!encounter)return;
 const d=Living.detail(world,s,encounter);
 $('encounterTag').textContent=d.tag;$('encounterName').textContent=d.name;$('encounterDetail').textContent=d.desc;
 $('encounterBag').textContent='Rucksack: '+loot.metal+' Metall · '+loot.food+' Nahrung · '+resourceText(loot);
 $('encounterNotice').textContent=message;
 encounterOptions=Living.offers(world,s,encounter);
 for(let i=0;i<4;i++){
  const el=$('encounterOption'+i),o=encounterOptions[i];el.hidden=!o;
  if(!o)continue;
  const used=world.life.offersUsed[o.key],locked=o.locked,afford=Living.can(loot,o.cost);
  el.disabled=!!used||!!locked||!afford||!!encounter.done;
  el.textContent=o.title+(o.intel||o.patron?'':'\n'+Living.costText(o.cost)+' → '+Living.costText(o.gain))+(used?' · Erledigt':locked?(o.active?' · Ausgewählt':o.patron&&world.life.patron?' · Bereits festgelegt':' · Ruf '+o.unlock+' benötigt'):!afford?' · Fehlende Vorräte':'')
 }
}
function chooseEncounter(i){
 if(engine.id!=='encounter'||!encounter||!encounterOptions[i])return;
 const result=Living.act(world,p,s,loot,encounter,encounterOptions[i].key);
 if(result.error){showEncounter(result.error);return}
 Score.cue('supply');showEncounter(result.notice);
 if(encounter.done){closeEncounter();say(result.notice,4)}
}
function closeEncounter(){if(engine.id==='encounter'){encounter=null;engine.go('game')}}
$('encounterClose').onclick=closeEncounter;
for(let i=0;i<4;i++)$('encounterOption'+i).onclick=()=>chooseEncounter(i);
$('tabResearch').onclick=()=>setLab('research');$('tabArsenal').onclick=()=>setLab('arsenal');$('tabRegions').onclick=()=>setLab('regions');$('tabKit').onclick=()=>setLab('kit');
function renderLab(message=''){
 const v=Progress.get(s);
 $('labTitle').textContent=labTab==='research'?'Technologiebaum · '+v.tech.length+'/12':labTab==='arsenal'?'Werkstatt & Arsenal':labTab==='kit'?'Ausrüstung & Werkstatt':'Expeditionsregionen';
 $('labStock').textContent='Lager: '+s.metal+' Metall · '+resourceText(v.stock);
 $('resupplyBox').hidden=labTab!=='arsenal';$('resupplyInfo').textContent=Combat.profile(gun).name+' · Reserve '+gun.reserve+'/'+Hardship.reserveCap(gun)+' · 3 Metall + 1 Bauteil (diese Expedition)';$('resupply').disabled=!Hardship.refill(s,gun).next;
 $('labToast').textContent=message;
 for(const [id,tab] of [['tabResearch','research'],['tabArsenal','arsenal'],['tabRegions','regions'],['tabKit','kit']])$(id).className=labTab===tab?'chosen':'';
 $('techGrid').hidden=labTab!=='research';$('arsenalGrid').hidden=labTab!=='arsenal';$('regionGrid').hidden=labTab!=='regions';$('kitGrid').hidden=labTab!=='kit';renderKit();
 for(let i=0;i<Progress.tech.length;i++){
  const n=Progress.tech[i],status=Progress.researchState(s,n),el=$('tech'+i);
  el.className=status;el.disabled=status==='locked'||status==='cost'||status==='done';
  costArt($('techCost'+i),status==='done'?{}:n.cost);
  const need=n.req.map(k=>Progress.tech.find(t=>t.id===k).name).concat(n.contract?['Aschewerk-Auftrag']:[],n.facility?[Progress.facilityText(n.facility)]:[]);
  el.textContent=(status==='done'?'✓ ':status==='locked'?'GESPERRT · ':'')+n.name+'\n'+n.desc+(need.length?'\nVoraussetzung: '+need.join(', '):'')
 }
 for(let i=0;i<Progress.wids.length;i++){
  const id=Progress.wids[i],w=Progress.weapons[id],owned=v.owned.includes(id),known=!w.unlock||v.tech.includes(w.unlock),facility=Progress.facilityReady(s,w.facility);
  costArt($('armCost'+i),owned?{}:w.cost);
  $('armName'+i).textContent=w.name+' · '+w.role;
  $('armDetail'+i).textContent=w.description+'\nSchaden '+w.damage+(w.pellets>1?' × '+w.pellets:'')+' · Reichweite '+Math.round(w.range*4)+' m · Magazin '+w.mag+' · Reserve '+(w.reserve===null?'∞':w.reserve)+(w.facility?'\n'+Progress.facilityText(w.facility):'');
  const el=$('armAction'+i);
  el.disabled=owned?v.equip===id:!known||!facility||!Progress.affordable(s,w.cost);
  el.textContent=owned?v.equip===id?'Ausgerüstet':'Ausrüsten':!known?'Bauplan fehlt':!facility?'Werkstatt fehlt / ohne Strom':'Herstellen'
 }
 for(let i=0;i<Progress.rids.length;i++){
  const id=Progress.rids[i],w=Progress.regions[id],known=!w.unlock||v.tech.includes(w.unlock),el=$('regionAction'+i);
  $('regionName'+i).textContent=w.name+' · Gefahr '+w.risk+'/3';
  $('regionDetail'+i).textContent=w.desc+'\n'+w.size*4+' × '+w.size*4+' m · '+w.mission+'\nAufträge gesichert: '+v.contracts[id]+'\n'+(known?'Sichere deine aktuelle Beute vor der Reise.':'Forschung: '+Progress.tech.find(n=>n.id===w.unlock).name);
  el.disabled=!known||world.region===id||carrying()||world.rescue?.found||world.contract.done;
  el.textContent=world.region===id?'Aktive Region':!known?'Region gesperrt':carrying()||world.rescue?.found||world.contract.done?'Erst Beute sichern':'Expedition beginnen'
 }
}
function renderKit(){
 const v=p.kit;
 for(const [i,id] of Inventory.ids.entries()){
  const def=Inventory.items[id],owned=Object.hasOwn(v.owned,id),equipped=v.equipped[def.slot]===id;
  costArt($('kitCost'+i),owned?(v.owned[id]<100?def.repair:{}):def.cost);
  $('kitName'+i).textContent=def.name+(equipped?' · AUSGERÜSTET':'');
  $('kitInfo'+i).textContent=def.detail+(owned&&def.protection?' Zustand '+v.owned[id]+'%':'')+(!owned&&def.tech?' · Forschung: '+Progress.tech.find(q=>q.id===def.tech).name:'')+(!owned&&def.facility?' · '+Progress.facilityText(def.facility):'');
  $('kitAction'+i).textContent=owned?(equipped?'Ablegen':'Ausrüsten'):'Herstellen';
  $('kitAction'+i).disabled=!owned&&!!Inventory.change({...s,equipment:v},'craft',id).error;
  $('kitRepair'+i).hidden=!owned||!def.repair;$('kitRepair'+i).textContent=def.repair?'Reparieren +45%':'Reparieren';
  $('kitRepair'+i).disabled=!!Inventory.change({...s,equipment:v},'repair',id).error
 }
}
function gearAction(action,id){
 if(engine.id!=='lab'||!inBunker&&!BZ.atHome(p)||Fortify.locked(world))return;
 const result=Inventory.change({...s,equipment:Inventory.clone(p.kit)},action,id);
 if(!result.next)return renderLab(result.error);
 const newKit=Inventory.get(result.next),cap=Inventory.capacity(result.next,newKit,Living.perks(s).weight);
 if(!Inventory.fits(loot,cap))return renderLab('Rucksack zu voll · Erst Beute sichern oder verwerfen.');
 if(!commit(result.next,true))return renderLab('Speichern fehlgeschlagen');
 p.kit=Inventory.clone(newKit);refreshKit();Score.cue('build');renderLab(result.notice)
}
for(const [i,id] of Inventory.ids.entries()){
 $('kitAction'+i).onclick=()=>gearAction(Object.hasOwn(p.kit.owned,id)?'equip':'craft',id);
 $('kitRepair'+i).onclick=()=>gearAction('repair',id)
}
function labAction(action,id){
 if(engine.id!=='lab'||!inBunker&&!BZ.atHome(p))return;
 if(action==='travel'&&(carrying()||world.rescue?.found||world.contract.done)){renderLab('Sichere zuerst die aktuelle Beute.');return}
 if(action==='travel'&&id===world.region)return;
 const result=Progress.change(action==='travel'?warningSnapshot(s):s,action,id);
 if(!result.next){renderLab(result.error);return}
 if(!commit(result.next)){renderLab('Speichern fehlgeschlagen.');return}
 if(action==='equip'){
  gun=guns[id]||(guns[id]=Combat.make(id,Progress.hasTech(Progress.get(s),'ammo')));refreshKit()
 }
 if(action==='travel'){seed++;reset()}else refreshKit();
 Score.cue('build');renderLab(result.notice)
}
$('resupply').onclick=()=>{
 if(engine.id!=='lab'||!inBunker&&!BZ.atHome(p))return;
 const result=Hardship.refill(s,gun);
 if(!result.next){renderLab(result.error);return}
 if(!commit(result.next)){renderLab('Speichern fehlgeschlagen');return}
 gun.reserve+=result.rounds;Score.cue('reload');renderLab('+'+result.rounds+' Reservemunition')
};
for(let i=0;i<Progress.tech.length;i++)$('tech'+i).onclick=()=>labAction('research',Progress.tech[i].id);
for(let i=0;i<Progress.wids.length;i++)$('armAction'+i).onclick=()=>{
 const id=Progress.wids[i];labAction(Progress.get(s).owned.includes(id)?'equip':'craft',id)
};
for(let i=0;i<Progress.rids.length;i++)$('regionAction'+i).onclick=()=>labAction('travel',Progress.rids[i]);
function openFort(){
 if(engine.id!=='game'||world.region!=='north'||!BZ.atHome(p)||Fortify.locked(world))return;
 engine.go('fortPanel');renderFort();Score.cue('select')
}
function closeFort(){if(engine.id==='fortPanel')engine.go('game')}
function renderFort(msg=''){
 const f=Fortify.get(s),pw=Fortify.power(s),stock=Progress.get(s).stock,o=f.parts.find(a=>a.cell===fortCell),type=Fortify.types[fortType];
 $('fortState').textContent='Struktur '+f.core+'% · Überstandene Angriffe '+f.wins+' · Stromreserve '+pw.left+'/'+pw.available+' · '+s.metal+' Metall · '+stock.parts+' Bauteile';
 for(let i=0;i<Fortify.count;i++){
  const el=$('fortCell'+i),part=f.parts.find(o=>o.cell===i),center=BZ.dist(Fortify.pos(i),BZ.home)<2.36;
  const blocked=!part&&Fortify.placeError(world,f,i,fortType,p,false);
  el.textContent=part?(part.type==='door'&&part.open?'O':Fortify.types[part.type].short):i===40?'B':center?'·':blocked?'×':'';
  el.className=(center?'core ':part?(part.hp<Fortify.types[part.type].hp?'damaged ':'built '):blocked?'blocked ':'')+(fortCell===i?'selected':'');
  el.setAttribute?.('aria-label','Raster '+(Math.floor(i/9)+1)+'/'+(i%9+1)+(part?' · '+Fortify.types[part.type].name+' '+part.hp+' LP':blocked?' · '+blocked:' · frei'));
  el.disabled=false
 }
 for(let i=0;i<Fortify.ids.length;i++){
  const id=Fortify.ids[i],d=Fortify.types[id],el=$('fortType'+i);
  el.className=id===fortType?'chosen':'';el.textContent=d.name+' · '+d.metal+' M'+(d.parts?' + '+d.parts+' B':'')
 }
 const err=o?'':Fortify.placeError(world,f,fortCell,fortType,p);
 $('fortDetail').textContent=o?Fortify.types[o.type].name+' · '+o.hp+'/'+Fortify.types[o.type].hp+' LP'+(Fortify.types[o.type].draw?' · '+(pw.online.includes(o.cell)?'ONLINE':'OHNE STROM'):'')+'\n'+Fortify.types[o.type].desc:type.name+' · '+type.hp+' LP'+(type.draw?' · '+type.draw+' Strom':'')+'\n'+type.desc+(err?'\n'+err:'');
 $('fortBuild').disabled=!!o||!!err||s.metal<type.metal||stock.parts<type.parts;
 $('fortRepair').hidden=!o;$('fortRepair').disabled=!o||o.hp>=Fortify.types[o.type].hp||s.metal<Fortify.repairCost(o);$('fortRepair').textContent=o?'Reparieren · '+Fortify.repairCost(o)+' M':'Reparieren';
 $('fortRemove').hidden=!o;$('fortRemove').disabled=!o;
 $('coreRepair').disabled=f.core===100||s.metal<Math.ceil(Math.min(25,100-f.core)/8);$('coreRepair').textContent='Bunkerstruktur reparieren · '+Math.ceil(Math.min(25,100-f.core)/8)+' M';
 const available=Fortify.available(s,world,p);
 $('raidStart').disabled=!available||carrying()||world.rescue?.found||world.contract.done||world.relay.phase==='charging';
 $('raidStart').textContent=available?'Angriff jetzt abfangen · '+Math.ceil(world.fort.warning)+' s bis fällig':f.core===0?'Erst Bunker reparieren':'Nächste Warnung: '+Math.max(0,f.nextRun-s.runs)+' gesicherte Expeditionen';
 $('fortNotice').textContent=msg||(available&&$('raidStart').disabled?'Erst Beute und Aufträge sichern.':'');
}
function fortAction(action){
 if(engine.id!=='fortPanel')return;
 const result=Fortify.change(s,world,p,action,fortCell,fortType);
 if(!result.next)return renderFort(result.error);
 if(!commit(warningSnapshot(result.next)))return renderFort('Speichern fehlgeschlagen.');
 Fortify.sync(world,s);Score.cue('build');renderFort(result.msg)
}
$('fortOpen').onclick=openFort;$('fortClose').onclick=closeFort;
for(let i=0;i<Fortify.count;i++)$('fortCell'+i).onclick=()=>{fortCell=i;renderFort()};
for(let i=0;i<Fortify.ids.length;i++)$('fortType'+i).onclick=()=>{fortType=Fortify.ids[i];renderFort()};
$('fortBuild').onclick=()=>fortAction('build');$('fortRepair').onclick=()=>fortAction('repair');$('fortRemove').onclick=()=>fortAction('remove');$('coreRepair').onclick=()=>fortAction('repairCore');
function warningSnapshot(save){
 if(world?.fort&&!Fortify.locked(world)&&save.runs>=Fortify.get(save).nextRun&&Fortify.get(save).core>0)
  return {...save,fortify:{...Fortify.get(save),warning:Math.ceil(world.fort.warning??65)}};
 return save
}
function startRaid(automatic=false){
 if(automatic?engine.id!=='game':engine.id!=='fortPanel'||carrying()||world.rescue?.found||world.contract.done||world.relay.phase==='charging')return;
 const result=Fortify.start(s,world,p);if(!result.next){if(!automatic)renderFort(result.error);return}
 if(!commit(result.next)){if(!automatic)renderFort('Speichern fehlgeschlagen.');return}
 Fortify.begin(world,s);if(!automatic)closeFort();say('Angriffswarnung · 12 Sekunden vorbereiten!',5);Score.cue('radio')
}
$('raidStart').onclick=()=>startRaid(false);
Score.setup();
engine.load(['items/recycler','terrain','fortify','supply','cover','station','field','scout','raider','drone','modules','interior','residents','expedition','weapons','spread','carbine','needle','ion','living','travelers']);
engine.register('title',{fps:30,draw:()=>titleScreen(engine,s,started)})
 .register('help',{fps:10,draw:()=>titleScreen(engine,s,started)})
 .register('game',{enter:()=>{started=true;hud()},update:simulate,draw:()=>{hud();renderGame()}})
 .register('fortPanel',{fps:4,draw:renderGame})
 .register('loot',{fps:4,draw:renderGame})
 .register('salvage',{fps:4,draw:()=>drawShelter(inside,Shelter.get(s),Fortify.get(s).core)})
 .register('inventory',{fps:4,draw:()=>inBunker?drawShelter(inside,Shelter.get(s),Fortify.get(s).core):renderGame()})
 .register('encounter',{fps:4,draw:renderGame})
 .register('lab',{fps:4,draw:()=>inBunker?drawShelter(inside,Shelter.get(s),Fortify.get(s).core):renderGame()})
 .register('atlas',{fps:10,draw:()=>drawAtlas(world,p,engine.clock)})
 .register('bunker',{enter:hudInterior,update:simulateInside,draw:()=>{hudInterior();drawShelter(inside,Shelter.get(s),Fortify.get(s).core)}})
 .register('bunkerPanel',{fps:8,draw:()=>drawShelter(inside,Shelter.get(s),Fortify.get(s).core)})
 .register('pause',{fps:4,draw:()=>inBunker?drawShelter(inside,Shelter.get(s),Fortify.get(s).core):renderGame()});
engine.start('title');
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  function ready(){if(!reg.waiting)return;$('refresh').hidden=false;say('Update bereit · Im Pausenmenü laden',5)}
  ready();
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')ready()})});
  $('refresh').onclick=()=>{if(!reg.waiting)return location.reload();navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('apply')};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})
 }).catch(()=>say('Offline-Modus nicht verfügbar',4))
}
