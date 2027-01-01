'use strict';
const $=id=>document.getElementById(id);
let store;
try{store=localStorage}catch{}
let s=BZ.load(store),seed=47+s.runs,world,p,loot,shot=0,beam=null,hit=0,dir=.4,t=0,paused=false;
let keys={},joy=[0,0],stickId=null,fireId=null,expire=0,last=null;
function say(message,seconds=2.2){$('msg').textContent=message;expire=t+seconds}
function reset(){
  p={...BZ.home,hp:100+BZ.armor(s.level)};
  loot={metal:0,food:0};world=BZ.world(seed);shot=0;beam=null;hit=0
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
    seed++;reset()
  }
}
function upgrade(){
  if(paused||!BZ.atHome(p))return;
  if(s.level>=7)return say('Bunker vollständig ausgebaut');
  let next=BZ.upgrade(s);
  if(next===s)return say('Noch '+(s.level*5-s.metal)+' Metall im Lager nötig');
  if(commit(next)){p.hp+=10;say('Stufe '+s.level+' · +10 maximale LP')}
}
function heal(){
  if(paused)return;
  let max=100+BZ.armor(s.level);
  if(p.hp>=max)return say('Gesundheit voll',1);
  if(loot.food>=2)loot.food-=2;
  else if(s.food>=2){if(!commit({...s,food:s.food-2}))return}
  else return say('Du brauchst 2 Nahrung');
  p.hp=Math.min(max,p.hp+35);say('Verband angelegt',1)
}
function fire(){
  if(shot>0||paused)return;
  shot=.265;
  const e=BZ.target(p,world.enemies,world.walls);
  if(!e)return say('Kein freies Ziel in Reichweite',.6);
  dir=Math.atan2((e.x-p.x+e.y-p.y)*.5,e.x-p.x-e.y+p.y);
  beam={x:e.x,y:e.y,until:t+.105};e.hp--;
  if(!e.hp){world.items.push({x:e.x,y:e.y,type:'metal'});say('Treffer · Metall liegt bereit',1)}
  else say('Treffer · '+e.hp+' LP übrig',.55)
}
function releaseStick(){stickId=null;joy=[0,0];$('knob').style.transform='none'}
function releaseFire(){fireId=null;$('fire').classList.remove('active')}
function releaseAll(){keys={};releaseStick();releaseFire()}
function pause(value){
  releaseAll();paused=value;last=null;$('overlay').hidden=!paused;
  $('account').textContent='Bunker '+s.level+' · '+s.runs+' Expeditionen gesichert · Lager mit '+s.metal+' Metall und '+s.food+' Nahrung.';
  if(!$('storage').textContent)$('storage').textContent='Gesicherte Vorräte und Ausbau bleiben auf diesem Gerät. Beim Neuladen endet die laufende Expedition.'
}
$('extract').onclick=secure;$('upgrade').onclick=upgrade;$('med').onclick=heal;
$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);
window.addEventListener('blur',()=>pause(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat)return pause(!paused);
  if(paused)return;
  if(e.code==='Space')e.preventDefault();
  keys[e.code]=true;if(e.repeat)return;
  if(e.code==='Space')fire();if(e.code==='KeyE')secure();if(e.code==='KeyB')upgrade();if(e.code==='KeyH')heal()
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
$('fire').onpointerdown=e=>{if(paused||fireId!==null)return;fireId=e.pointerId;e.currentTarget.setPointerCapture(fireId);$('fire').classList.add('active');fire()};
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  for(const id of ['stick','fire'])$(id).addEventListener(type,e=>{
    if(e.pointerId===stickId)releaseStick();
    if(e.pointerId===fireId)releaseFire()
  })
}
function hud(){
 const at=BZ.atHome(p),max=100+BZ.armor(s.level);
 $('bar').style.width=p.hp/max*100+'%';$('bar').style.background=p.hp<35?'#ff7559':'#77ead1';
 const fields={health:Math.ceil(p.hp)+'/'+max+' LP · STUFE '+s.level,metal:loot.metal,food:loot.food,bank:s.metal,
  zone:at?'Nordwald · Bunker':'Bunker · '+Math.round(BZ.dist(p,BZ.home)*4)+' m',
  goal:s.level>=7?'Vorräte sichern':s.metal>=5*s.level?(at?'Ausbau bereit':'Zurück zum Ausbau'):s.metal+loot.metal>=5*s.level?'Beute im Bunker sichern':'Metall sammeln · '+(s.metal+loot.metal)+' / '+s.level*5,
  upgrade:'Ausbau · '+s.level*5};
 for(let id in fields)if($(id).textContent!==String(fields[id]))$(id).textContent=fields[id];
 $('base').hidden=!at;$('upgrade').hidden=s.level>=7;
 if(t>expire&&$('msg').textContent)$('msg').textContent=''
}
function tick(dt){
 t+=dt;shot=Math.max(0,shot-dt);hit=Math.max(0,hit-dt);
 if(beam&&beam.until<t)beam=null;
 const x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),
 y=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),v=dt*3/Math.max(1,Math.hypot(x,y));
 BZ.move(p,(x+y)*v,(y-x)*v,world.walls);
 if(!beam&&(x||y))dir=Math.atan2(y,x);
 if(keys.Space||fireId!==null)fire();
 for(let i=world.items.length-1;i>=0;i--){
  let q=world.items[i];if(BZ.dist(p,q)<.74&&BZ.clear(p,q,world.walls)){
   loot[q.type]+=2;world.items.splice(i,1);say(q.type==='metal'?'+2 Metall':'+2 Nahrung',1)
  }
 }
 if(!BZ.atHome(p))for(let e of world.enemies)if(e.hp>0){
  BZ.pursue(e,p,world.walls,dt*(e.max===5?.99:1.37));
  if(BZ.dist(e,p)<.92&&BZ.clear(e,p,world.walls)){p.hp-=dt*(e.max===5?23:16);hit=.19}
 }
 if(p.hp<=0){seed++;reset();say('Gefallen · Beute verloren. Lager sicher.',3)}
 hud();drawScene({p,world,level:s.level,t,beam,hit,dir,walk:!!(x||y)})
}
function frame(ms){
 if(!paused){tick(last===null?0:Math.min(.05,(ms-last)/1000));last=ms}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  function ready(){if(!reg.waiting)return;$('refresh').hidden=false;say('Update bereit · Im Pausenmenü laden',5)}
  ready();
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')ready()})});
  $('refresh').onclick=()=>{if(!reg.waiting)return location.reload();navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('apply')};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})
 }).catch(()=>say('Offline-Modus nicht verfügbar',4))
}
