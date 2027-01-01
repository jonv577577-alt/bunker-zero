'use strict';
const $=id=>document.getElementById(id);
let store;
try{store=localStorage}catch{}
let s=BZ.load(store),seed=47+s.runs,world,p,loot,beam=null,hit=0,dir=.4,t=0,paused=true,drone=null,buildTime=-10,started=false;
let gun,aimStick=null,origin=null,opened=null,foot=0;
let keys={},joy=[0,0],stickId=null,fireId=null,expire=0;
function say(message,seconds=2.2){$('msg').textContent=message;expire=t+seconds}
function reset(){
  p={...BZ.home,hp:100+BZ.armor(s.level)};
  loot={metal:0,food:0,cell:0,shield:0,ammo:0,speed:0};gun=Combat.make();world=BZ.world(seed);Supply.prepare(world,seed);drone=Wing.create(p,s.level);buildTime=-10;beam=null;hit=0
}
reset();
try{store.setItem('bz.check','1');store.removeItem('bz.check')}catch{say('Speicher blockiert · Kein Speichern möglich',6);$('storage').textContent='Speicher blockiert.'}
function commit(next){
  try{BZ.save(store,next);s=next;return true}catch{say('Speichern fehlgeschlagen. Beute bleibt erhalten.');return false}
}
function secure(){
  if(paused||!BZ.atHome(p))return;
  if(!loot.metal&&!loot.food)return say('Sammle zuerst eine Kiste.');
  let next;
  try{next=BZ.extract(s,loot)}catch{return say('Lager voll. Beute bleibt erhalten.')}
  if(commit(next)){
    say('Gesichert · '+loot.metal+' Metall und '+loot.food+' Nahrung');
    Score.cue('secure');seed++;reset()
  }
}
function upgrade(){
  if(paused||!BZ.atHome(p))return;
  if(s.level>=7)return say('Bunker vollständig ausgebaut');
  let next=BZ.upgrade(s);
  if(next===s)return say('Noch '+(s.level*5-s.metal)+' Metall im Lager nötig');
  if(commit(next)){
    p.hp+=10;buildTime=t;Score.cue('build');
    if(!drone)drone=Wing.create(p,s.level);
    say('Stufe '+s.level+' · '+Wing.names[s.level]+' aktiv',3)
  }
}
function heal(){
  if(paused)return;
  let max=100+BZ.armor(s.level);
  if(p.hp>=max)return say('Gesundheit voll',1);
  if(loot.food>=2)loot.food-=2;
  else if(s.food>=2){if(!commit({...s,food:s.food-2}))return}
  else return say('Du brauchst 2 Nahrung');
  p.hp=Math.min(max,p.hp+(s.level>=4?55:35));Score.cue('supply');say('Verband angelegt',1)
}
function fire(){
 if(paused)return;
 const a=Combat.shoot(gun,p,world,loot,aimStick);
 if(!a){
  if(!gun.delay&&!gun.reload&&!aimStick&&t>expire)say('Kein Ziel · Zum freien Zielen ziehen',.66);
  return
 }
 Score.cue('fire');if(gun.reload)Score.cue('reload');
 dir=Math.atan2((a.x+a.y)*.5,a.x-a.y);
 beam={until:t+.082}
}
function interact(){
 if(paused)return;
 const q=Supply.nearest(world,p,s.level);if(!q)return;
 if(q.type==='relay'){
  if(Supply.activate(world,p,loot)){say('Verbindung läuft · Im Kreis bleiben');Score.cue('build')}
  else say('Energiezelle aus einem Rucksack holen');
  return
 }
 opened=q;
 const [name,detail]=Supply.gear[q.mod];
 $('spoils').style.setProperty?.('--loot',Supply.colors[q.tier]);
 $('rank').textContent=Supply.ranks[q.tier];
 $('source').textContent=q.type==='pack'?'Gegner-Rucksack':'Vorratskiste';
 $('finds').textContent=q.metal+' Metall · '+q.food+' Nahrung'+(q.cell?' · 1 Energiezelle':'');
 $('effect').textContent='Vorräte mitnehmen und '+name+' nutzen ('+detail+') oder zerlegen.';
 $('equip').textContent='Nutzen';
 $('scrap').textContent='Zerlegen · +'+q.scrap+' Metall';
 engine.go('loot');Score.cue('select')
}
function finish(choice){
 if(engine.id!=='loot')return;
 const q=opened;opened=null;
 const m=choice&&Supply.take(world,p,loot,s.level,q,choice);
 engine.go('game');
 if(m){
  Score.cue('supply');say('+'+m+' Metall · +'+q.food+' Nahrung'+(choice==='use'?' · '+Supply.gear[q.mod][0]:''),2.15)
 }
}
function loadGun(){if(!paused&&Combat.reload(gun))Score.cue('reload')}
$('reload').onclick=loadGun;$('interact').onclick=interact;
$('equip').onclick=()=>finish('use');$('scrap').onclick=()=>finish('scrap');$('dismiss').onclick=()=>finish(null);
function releaseStick(){stickId=null;joy=[0,0];$('knob').style.transform='none'}
function releaseFire(){fireId=null;aimStick=null;origin=null;$('aimdot').hidden=true;$('fire').classList.remove('active')}
function releaseAll(){keys={};releaseStick();releaseFire()}
function pause(value){
  if(engine.id==='title'||engine.id==='help')return;
  engine.go(value?'pause':'game')
}
function showInfo(help){
 $('heading').textContent=help?'So spielst du':'Expedition pausiert';
 $('resume').textContent=help?'Zurück':'Weiterspielen';
 $('home').hidden=help;
 $('account').textContent='Bunker '+s.level+' · '+s.runs+' Expeditionen gesichert · Lager mit '+s.metal+' Metall und '+s.food+' Nahrung.';
 $('next').textContent=s.level<7?'Nächster Ausbau für '+(s.level*5)+' Metall · '+Wing.names[s.level+1]:'Maximalstufe · Notrettung einmal pro Expedition';
 if(!$('storage').textContent)$('storage').textContent='Lager und Ausbau bleiben auf diesem Gerät. Beim Neuladen endet die laufende Expedition.'
}
engine.onChange=id=>{
 releaseAll();paused=id!=='game';
 $('spoils').hidden=id!=='loot';
 Score.change(id==='game'?'field':id==='title'?'menu':'low');
 $('start').hidden=id!=='title';$('session').hidden=id!=='game';
 $('overlay').hidden=id!=='pause'&&id!=='help';
 if(id==='pause'||id==='help')showInfo(id==='help');
 if(id==='title')$('play').setAttribute?.('aria-label',started?'Fortsetzen':'Spielen')
};
$('extract').onclick=secure;$('upgrade').onclick=upgrade;$('med').onclick=heal;
$('play').onclick=()=>{Score.unlock();Score.cue('select');engine.go('game')};
$('about').onclick=()=>engine.go('help');
$('home').onclick=()=>engine.go('title');
$('pause').onclick=()=>pause(true);
$('resume').onclick=()=>engine.go(engine.id==='help'?'title':'game');
const loseFocus=()=>{if(engine.id==='game')pause(true);engine.resetTime()};
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){
  if(engine.id==='loot')finish(null);else if(engine.id==='help')engine.go('title');
  else pause(!paused);
  return
 }
 if(engine.id==='title'&&e.code==='Enter'&&!e.repeat&&e.target?.tagName!=='BUTTON'){
  e.preventDefault();engine.go('game');return
 }
 if(paused)return;
 if(e.code==='Space')e.preventDefault();
 keys[e.code]=true;if(e.repeat)return;
 if(e.code==='KeyF')interact();if(e.code==='KeyR')loadGun();if(e.code==='Space')fire();if(e.code==='KeyE')secure();if(e.code==='KeyB')upgrade();if(e.code==='KeyH')heal()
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
 if(paused||fireId!==null)return;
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
function hud(){
 const at=BZ.atHome(p),max=100+BZ.armor(s.level);
 $('bar').style.width=p.hp/max*100+'%';$('bar').style.background=p.hp<35?'#ff7559':'#77ead1';
 const q=Supply.nearest(world,p,s.level),relay=world.relay;
 const charging=relay.phase==='charging',inside=BZ.dist(p,relay)<=2.6;
 const objective=charging?(inside?'Halten · '+Math.ceil(8-relay.time)+' s':'Zurück in den Kreis'):world.gold?'Goldene Kiste öffnen':relay.phase==='claimed'?'Beute sichern':loot.cell?'Funkmast aktivieren':world.items.some(i=>i.type==='pack')?'Rucksack durchsuchen':'Energiezelle bergen';
 const fields={health:Math.ceil(p.hp)+'/'+max+' LP · STUFE '+s.level,metal:loot.metal,food:loot.food,bank:s.metal,
  zone:at?'Nordwald · Bunker':'Bunker · '+Math.round(BZ.dist(p,BZ.home)*4)+' m',
  goal:at?(loot.metal||loot.food?'Beute sichern':s.level<7&&s.metal>=5*s.level?'Ausbau bereit':objective):objective,
  reload:gun.reload?'Lädt '+gun.reload.toFixed(1)+' s':gun.ammo+' / '+Combat.capacity,
  buffs:[loot.shield?'S '+Math.ceil(loot.shield):'',loot.ammo?'×2 · '+loot.ammo:'',loot.speed?'Turbo '+loot.speed:''].filter(Boolean).join('  '),
  interact:!q?'':q.type==='relay'?'Aktivieren':q.type==='pack'?'Durchsuchen':Supply.ranks[q.tier]+' · Öffnen',
  upgrade:(s.level===1?'Drohne':'Ausbau')+' · '+s.level*5};
 $('interact').hidden=!q;
 $('interact').style.borderColor=q?Supply.colors[q.tier]||'#74f9db':'';
 $('reload').style.color=gun.ammo<=3?'#ff955e':'#fff';
 for(let id in fields)if($(id).textContent!==String(fields[id]))$(id).textContent=fields[id];
 $('base').hidden=!at||!!q;$('upgrade').hidden=s.level>=7;
 if(t>expire&&$('msg').textContent)$('msg').textContent=''
}
function simulate(dt){
 if(paused)return;
 t+=dt;hit=Math.max(0,hit-dt);
 if(beam&&beam.until<t)beam=null;
 const x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),
 y=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),v=dt*3/Math.max(1,Math.hypot(x,y));
 const ox=p.x,oy=p.y;
 BZ.move(p,(x+y)*v,(y-x)*v,world.walls);
 foot+=Math.hypot(p.x-ox,p.y-oy);
 if(foot>.955){Score.cue('step');foot=0}
 if(!beam&&(x||y))dir=Math.atan2(y,x);
 Combat.step(gun,p,world,dt,Score.cue);
 gun.aim=Combat.aim(p,world,aimStick);
 if(aimStick)dir=Math.atan2(aimStick.y,aimStick.x);
 if(keys.Space||fireId!==null)fire();
 if(Combat.enemies(gun,p,world,loot,dt,Score.cue))hit=.34;
 if(world.relay.blast)world.relay.blast.left-=dt;
 const warning=Supply.pulse(world,p,loot,dt);
 if(warning==='warn'){Score.cue('warn');say('Roter Kreis · Ausweichen!',1.26)}
 if(warning==='hurt'){hit=.35;Score.cue('hurt')}
 if(warning==='evade')say('Ausgewichen',.6);
 if(world.relay.phase==='charging'&&!world.relay.reinforced&&world.relay.time>=3.98&&BZ.dist(p,world.relay)<=2.6)say('Verstärkung im Anmarsch',1.2);
 if(Supply.charge(world,p,dt)){Score.cue('build');say('Signal bestätigt · Goldene Kiste bereit')}
 Score.change(gun.threat||world.relay.phase==='charging'?'danger':'field');
 if(p.hp<=0){
  if(s.level>=7&&drone?.save){
   drone.save=false;Object.assign(p,BZ.home,{hp:45});
   drone.x=p.x;drone.y=p.y;drone.shot=null;drone.pick=null;beam=null;hit=0;
   say('Notrettung · Beute jetzt sichern!',4)
  }else{seed++;reset();say('Gefallen · Beute verloren. Lager sicher.',3)}
  return
 }
 const lastShot=drone?.shot;
 Wing.advance(drone,s.level,p,world,dt,t);
 if(drone?.shot&&drone.shot!==lastShot)Score.cue('drone')
}
function renderGame(){
 drawScene({p,world,level:s.level,t,beam,hit,dir,walk:!!(joy[0]||joy[1]),drone,buildTime,gun,loot,manual:!!aimStick})
}
function tick(dt){
 if(paused)return;
 engine.viewport(innerWidth,innerHeight,devicePixelRatio);
 simulate(dt);hud();renderGame()
}
Score.setup();
engine.load(['supply','cover','station','field','scout','raider','drone','modules']);
engine.register('title',{fps:30,draw:()=>titleScreen(engine,s,started)})
 .register('help',{fps:10,draw:()=>titleScreen(engine,s,started)})
 .register('game',{enter:()=>{started=true;hud()},update:simulate,draw:()=>{hud();renderGame()}})
 .register('loot',{fps:4,draw:renderGame})
 .register('pause',{fps:4,draw:renderGame});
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
