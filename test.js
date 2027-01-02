'use strict';
const test=require('node:test'),a=require('node:assert/strict'),b=require('./core'),vm=require('node:vm'),fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const zero=b.fresh(),max=Number.MAX_SAFE_INTEGER,loot={metal:6,food:2};
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('003 save format and backup recovery',()=>{
 let db=storage();b.save(db,zero);b.save(db,b.extract(zero,loot));a.equal(b.load(db).metal,6);db.setItem('bz.save','broken');a.deepEqual(b.load(db),zero)
});
test('malformed saves',()=>{for(const n of [NaN,-1,5.1,Infinity,max+1])a.equal(b.valid({...zero,metal:n}),false)});
test('reject overflow before saving',()=>{for(let k of ['metal','food','runs'])a.throws(()=>b.extract({...zero,[k]:max},loot))});
test('upgrade and health bonus',()=>{a.equal(b.upgrade(zero),zero);let u=b.upgrade(b.extract(zero,loot));a.equal(u.level,2);a.equal(u.metal,1);a.equal(b.armor(2),10);a.equal(b.armor(8),60)});
test('map and safe spawns for 30 seeds',()=>{
 for(let i=47;i<77;i++){
  let w=b.world(i);a.ok(b.free(b.home,w.walls));a.equal(w.items.length,8);a.equal(w.enemies.length,20);
  for(let e of [...w.items,...w.enemies])a.ok(b.free(e,w.walls)&&!b.atHome(e))
 }
});
const actor={x:1,y:3},wall=[{x:3,y:3,r:.56}];
test('nearest visible target through gaps',()=>{
 let visible={x:1,y:6.5,hp:1},covered={x:4,y:3,hp:1};
 a.equal(b.target(actor,[covered,visible],wall),visible);a.equal(b.target(actor,[covered],wall),null);
 a.equal(b.target(actor,[visible,covered],[]),covered)
});
test('dead and far targets ignored',()=>a.equal(b.target(actor,[{...actor,hp:0},{x:8,y:3,hp:1}],[]),null));
test('obstacle collision with sliding',()=>{
 let p={...actor};b.move(p,5,0,wall);a.ok(p.x<2.22);b.move(p,.15,.2,wall);a.ok(p.y>3&&b.free(p,wall))
});
test('enemy movement respects obstacles',()=>{
 let e={x:5,y:3};for(let i=0;i<90;i++){b.pursue(e,actor,wall,.06);a.ok(b.free(e,wall))}
});
test('map edge',()=>{let p={...actor};b.move(p,-3,-4,[]);a.ok(p.x>=.5&&p.y>=.5)});
function game(autoStart=true){
 const el={},events={},db=storage();
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient(){return gradient},createRadialGradient(){return gradient}},{get:(obj,k)=>obj[k]??((...args)=>{for(const n of args)if(typeof n==='number')a.ok(Number.isFinite(n))})});
 const win={BZ:b,localStorage:db,innerWidth:896,innerHeight:414,devicePixelRatio:2,navigator:{},requestAnimationFrame(){},addEventListener(k,f){events[k]=f}};
 const doc=win.document={getElementById:k=>el[k],querySelector:()=>({getContext:()=>ctx}),addEventListener:win.addEventListener};
 for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g))el[id]={classList:{add(){},remove(){}},style:{},textContent:'',addEventListener(k,f){this['on'+k]=f},getBoundingClientRect(){return {width:100,height:100,left:0,top:0}},setPointerCapture(){}};
 win.window=win;
 const context=vm.createContext(win),run=code=>vm.runInContext(code,context);
 for(const [,name] of read('index.html').matchAll(/<script src="\.\/(.*?)"/g))run(read(name));
 if(autoStart)el.play.onclick();
 return {run,el,events,db}
}
test('render commands and HUD with mocked canvas at four sizes',()=>{
 const {run,el}=game();
 for(const [w,h] of [[896,414],[375,812],[667,375],[1920,1080]])run('innerWidth='+w+';innerHeight='+h+';tick(.02)');
 a.match(el.health.textContent,/100\/100/)
});
test('unrelated touch cannot release joystick, cancel stops movement',()=>{
 let {run,el}=game(),s=el.stick;s.onpointerdown({currentTarget:s,pointerId:1,clientX:82,clientY:50});s.onpointerup({pointerId:2});a.equal(run('joy[0]'),1);s.onpointercancel({pointerId:1});a.equal(run('joy[0]'),0)
});
test('blur pauses and releases both controls',()=>{
 let {run,el,events}=game();el.stick.onpointerdown({currentTarget:el.stick,pointerId:1,clientX:82,clientY:50});el.fire.onpointerdown({currentTarget:el.fire,pointerId:2});events.blur();
 a.ok(run('paused && stickId===null && fireId===null && joy[0]===0'))
});
test('actual expedition with chest decision, return and save',()=>{
 let {run,db}=game();
 let expected=run('world.items[0].metal+world.items[0].scrap');
 run('Object.assign(p,{x:10.7,y:7.1});tick(.03);interact();finish("scrap");Object.assign(p,BZ.home);secure()');
 a.equal(b.load(db).metal,expected);a.equal(run('loot.metal'),0)
});
test('failure preserves loot and bank',()=>{
 let {run,db}=game();db.setItem=()=>{throw Error('quota')};run('loot.metal=4;secure()');a.equal(run('loot.metal'),4);a.equal(run('s.runs'),0)
});
test('no remote or empty extraction',()=>{
 let {run}=game();run('secure();p.x=14;loot.metal=6;secure()');a.equal(run('s.runs'),0)
});
test('upgrade, heal, death and reload',()=>{
 const {run,db}=game();run('loot={metal:6,food:2};secure();upgrade();p.hp=87;heal()');a.equal(run('p.hp'),110);a.equal(b.load(db).food,0);
 run('loot.metal=4;p.hp=0;tick(.01)');a.equal(run('loot.metal'),0);a.equal(b.load(db).metal,1);a.equal(b.load(db).level,2)
});
test('shot cooldown, bullet flight, kill and one pack',()=>{
 let {run}=game();run('p.x=12;world.walls=[];world.enemies=[{x:13,y:8,hp:2}];fire();fire()');a.equal(run('gun.ammo'),11);a.equal(run('world.enemies[0].hp'),2);
 run('for(let i=0;i<13;i++)simulate(1/60)');a.equal(run('world.enemies[0].hp'),1);
 run('fire();simulate(.05)');a.equal(run("world.items.filter(i=>i.type==='pack').length"),1)
});
test('PWA cache under a project subdirectory and simulated network loss',async()=>{
 let events={},cached=new Map(),base='https://example.org/bunker-zero/',resp;
 const key=url=>new URL(url.url||url,base).href;
 const cache={async addAll(files){for(let f of files)cached.set(key(f),read(key(f).slice(base.length)||'index.html'))},async match(r){return cached.get(key(r))}};
 vm.runInNewContext(read('sw.js'),{URL,Request,Promise,self:{location:new URL(base),addEventListener(k,f){events[k]=f}},caches:{open:async()=>cache},fetch(){throw Error('offline')}});
 events.install({waitUntil:p=>resp=p});await resp;
 for(let path of ['','index.html','game.js','render.js','core.js','manifest.webmanifest','icon-192.png','icon-512.png','scout.webp','raider.webp','station.webp','field.webp','drone.webp','modules.webp','supply.webp','cover.webp','wing.js','combat.js','title.js','engine.js','audio.js','supply.js','nord.mp3','raid.mp3','shelter.js','shelter-render.js','interior.webp','residents.webp','progression.js','regions.js','atlas.js','expedition.webp','weapons.webp','spread.webp','carbine.webp','needle.webp','ion.webp','living.js','living.webp','travelers.webp','hardship.js','fortify.js','fortify.webp','landscape.js','terrain.webp','inventory.js','equipment.webp','?home']){
  events.fetch({request:{method:'GET',url:base+path,mode:path==='?home'?'navigate':'same-origin'},respondWith:p=>resp=p});
  a.equal(await resp,read(!path||path==='?home'?'index.html':path))
 }
});
test('Blender atlases have the required cell counts and pixel sizes',()=>{
 for(const [file,w,h] of [['scout',1600,1280],['raider',1600,1280],['station',544,544],['field',768,512],['modules',1344,896],['supply',768,512],['drone',768,384],['cover',1920,1080],['interior',768,512],['residents',480,320],['expedition',768,768],['weapons',1280,160],['spread',1600,1280],['carbine',1600,1280],['needle',1600,1280],['ion',1600,1280],['living',512,512],['travelers',480,320],['fortify',768,512]]){
  const buf=fs.readFileSync(__dirname+'/'+file+'.webp');
  a.equal(buf.toString('ascii',8,16),'WEBPVP8X');
  a.equal(buf.readUIntLE(24,3)+1,w);a.equal(buf.readUIntLE(27,3)+1,h);
 }
});
test('all eight directions, stride, recoil and impact particles',()=>{
 let cells=[],loaded=[];
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,drawImage(img,x,y){if(img.url==='./scout.webp')cells.push([x/160,y/160])}},{get:(o,k)=>o[k]??(()=>{})});
 class Image{set src(v){loaded.push(v);this.url=v;this.onload()}}
 const scene=vm.runInNewContext(read('engine.js')+';'+read('supply.js')+';'+read('render.js')+';engine.viewport(896,414,2);engine.load(["scout","raider","station","field"]);drawScene',{innerWidth:896,innerHeight:414,devicePixelRatio:2,BZ:b,Image,document:{querySelector:()=>({getContext:()=>ctx})}});
 const p={x:8,y:8},world=b.world(47);
 for(let k=0;k<8;k++)scene({world,p,level:1,dir:Math.atan2(.5*Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)),t:k/30});
 a.deepEqual(cells.map(c=>c[1]),[0,1,2,3,4,5,6,7]);a.equal(loaded.length,4);
 p.x+=.15;scene({world,p,level:1,dir:0,t:.3});a.ok(cells.at(-1)[0]>=1&&cells.at(-1)[0]<=8);
 scene({world,p,level:1,dir:0,t:.4,beam:{x:10,y:6}});a.equal(cells.at(-1)[0],9);
});
test('engine starts on title, does not advance world and resumes without catch-up',()=>{
 const {run,el}=game(false);run('engine.frame(0);engine.frame(1500)');a.equal(run('t'),0);a.equal(run('engine.id'),'title');
 el.about.onclick();a.equal(run('engine.id'),'help');el.resume.onclick();el.play.onclick();
 run('engine.frame(2500);engine.frame(2550)');a.ok(Math.abs(run('t')-.05)<1e-8);
 el.pause.onclick();el.home.onclick();run('engine.frame(6000)');el.play.onclick();run('engine.frame(8000)');
 a.ok(Math.abs(run('t')-.05)<1e-8)
});
test('60 Hz simulation runs equally at 30, 60 and 120 Hz presentation',()=>{
 const Engine=require('./engine.js');
 for(const f of [30,60,120]){let n=0;const e=new Engine({canvas:{getContext(){}}});e.register('x',{update:()=>n++});e.go('x');for(let i=0;i<=f;i++)e.frame(1000*i/f);a.equal(n,60)}
});
test('manual drag rotates aim in screen space and cover stops bullets',()=>{
 const {run}=game();
 run('p.x=12;world.enemies=[{x:14,y:6,hp:2}];world.walls=[{x:13,y:7,r:.4}];aimStick={x:1,y:0};fire()');
 a.ok(run('gun.bullets[0].dx>.7&&gun.bullets[0].dy<-.7'));
 run('Combat.step(gun,p,world,.2,Score.cue)');a.equal(run('world.enemies[0].hp'),2);a.equal(run('gun.bullets.length'),0)
});
test('empty magazine starts automatic reload and blocks fire',()=>{
 const {run}=game();run('p.x=12;world.walls=[];world.enemies=[];gun.ammo=1;aimStick={x:1,y:0};fire();simulate(.05);fire()');
 a.equal(run('gun.ammo'),0);a.ok(run('gun.reload>0'));
 run('for(let i=0;i<73;i++)simulate(1/60)');a.equal(run('gun.ammo'),12)
});
test('dodge telegraphed attack and shield absorbs the next attack',()=>{
 const {run}=game();run('p.x=11;world.enemies=[{x:11.5,y:8,hp:3,max:3}];simulate(.01)');
 a.ok(run('world.enemies[0].wind>0'));run('p.x=9.8;simulate(.35)');a.equal(run('p.hp'),100);
 run('p.x=11;loot.shield=20;world.enemies[0].wind=.01;simulate(.02)');a.equal(run('loot.shield'),6);a.equal(run('p.hp'),100)
});
test('no automatic pickup, closing loot retains contents, use cannot duplicate',()=>{
 const {run,el}=game();run('p.x=10.7;p.y=7.1;tick(.01);world.items[0].mod="ammo"');a.equal(run('loot.metal'),0);
 el.interact.onclick();a.equal(run('engine.id'),'loot');el.dismiss.onclick();a.equal(run('world.items.length'),9);
 el.interact.onclick();el.equip.onclick();el.equip.onclick();a.equal(run('loot.ammo'),6);a.equal(run('world.items.length'),8)
});
test('rarity distribution, seeded loot variety, clear relay on 50 maps',()=>{
 const supply=require('./supply'),rolls=new Set();
 for(let i=47;i<97;i++){
  const w=b.world(i);supply.prepare(w,i);a.ok(b.free(w.relay,w.walls,.49));
  a.deepEqual([0,1,2].map(t=>w.items.filter(q=>q.tier===t).length),[3,3,2]);rolls.add(w.items[0].mod+'-'+w.items[0].metal)
 }
 a.ok(rolls.size>4)
});
test('enemy pack to relay to legendary chest with no double redemption',()=>{
 const {run}=game();run('Object.assign(p,{x:15.35,y:6.14});interact()');a.equal(run('world.relay.phase'),'off');
 run('world.enemies[0].hp=0;world.enemies[0].x=13;Supply.drop(world,world.enemies[0]);p.x=13;p.y=7;interact();finish("use")');
 a.equal(run('loot.cell'),1);
 run('p.x=15.35;p.y=6.14;interact();p.x=11;Supply.charge(world,p,9)');a.equal(run('world.relay.time'),0);
 run('p.x=15.35;for(let i=0;i<Math.round(world.relay.required*60);i++)Supply.charge(world,p,1/60)');
 a.equal(run('world.gold.tier'),3);const reward=run('world.gold.metal+world.gold.scrap+loot.metal');run('interact();finish("scrap");finish("scrap")');a.equal(run('world.relay.phase'),'claimed');a.equal(run('loot.metal'),reward)
});
test('drone assists without taking away the choice or hiding the base',()=>{
 const {run}=game();run('s.level=5;reset();tick(.02)');a.ok(run('$("interact").hidden&&!$("base").hidden'));
 run('p.x=9.9;p.y=6;for(let i=0;i<85;i++)simulate(1/60)');a.equal(run('loot.metal'),0);a.ok(run('drone.pick'))
});
test('full upgrade rescues once, then death wipes the backpack only',()=>{
 const {run}=game();run('s.level=7;reset();loot.metal=12;p.hp=0;simulate(.02)');a.equal(run('p.hp'),45);a.equal(run('loot.metal'),12);
 run('p.hp=0;simulate(.02)');a.equal(run('loot.metal'),0)
});
test('second wave is triggered once by active defense time',()=>{
 const {run}=game();run('Object.assign(p,{x:15.3,y:6.1});loot.cell=1;interact()');
 const first=run('world.enemies.length');
 run('Supply.charge(world,p,6.2);Supply.charge(world,p,1)');a.equal(run('world.enemies.length'),first+2)
});
test('audio crossfade directions and music/effects sliders independent',async()=>{
 const values=[],sliders={music:{value:55},fx:{value:72}};
 const make=()=>{let n=values.length;values.push(0);return {connect(){},gain:{setTargetAtTime(v){values[n]=v}}}};
 class AC{
  constructor(){this.currentTime=0;this.state='running';this.sampleRate=64}
  createGain(){return make()}createBuffer(){return {getChannelData:()=>new Float32Array(64)}}
  resume(){return Promise.resolve()}decodeAudioData(){return Promise.resolve({})}
  createBufferSource(){return {connect(){},start(){}}}
 }
 const sound=vm.runInNewContext(read('audio.js')+';Score',{window:{AudioContext:AC,addEventListener(){}},fetch:async()=>({arrayBuffer:async()=>[]}),document:{getElementById:id=>sliders[id],addEventListener(){}}});
 sound.setup();sound.unlock();a.ok(values[1]>0&&values[2]===0);
 sound.change('danger');a.ok(values[1]===0&&values[2]>0);
 sliders.music.value=0;sliders.music.oninput();a.deepEqual(values,[.72,0,0]);
 sliders.fx.value=0;sliders.fx.oninput();a.deepEqual(values,[0,0,0])
});
test('manual input is released by pointer cancel',()=>{
 let {run,el}=game();const e={currentTarget:el.fire,pointerId:6,clientX:40,clientY:32};
 el.fire.onpointerdown(e);el.fire.onpointermove({...e,clientX:10});a.equal(run('aimStick.x'),-1);
 el.fire.onpointercancel(e);a.ok(run('aimStick===null&&fireId===null'))
});
test('title fits landscape and portrait with large touch targets',()=>{
 const {run,el}=game(false);
 for(const [w,h] of [[375,812],[896,414],[667,375],[320,568],[568,320],[1024,768]]){
  run('innerWidth='+w+';innerHeight='+h+';engine.frame(500)');
  for(const {style:q} of [el.play,el.about]){
   a.ok(parseFloat(q.width)>=44&&parseFloat(q.height)>=44);
   a.ok(parseFloat(q.left)+parseFloat(q.width)<=w&&parseFloat(q.top)+parseFloat(q.height)<=h)
  }
 }
});
test('relay pulses hit the marked position but can be dodged',()=>{
 const {run}=game();run('p.x=15;p.y=6;loot.cell=1;interact();world.relay.time=1.51');
 a.equal(run('Supply.pulse(world,p,loot,0)'),'warn');
 a.equal(run('Supply.pulse(world,p,loot,1.3)'),'hurt');a.equal(run('p.hp'),66);
 run('world.relay.time=5.31;Supply.pulse(world,p,loot,0);p.x=13.65');
 a.equal(run('Supply.pulse(world,p,loot,1.3)'),'evade');a.equal(run('p.hp'),66)
});

const shelter=require('./shelter');
test('009 preserves unchanged schema-1 save and backup; shelter defaults are optional',()=>{
 const old={schema:1,metal:29,food:12,level:5,runs:16},db=storage();
 b.save(db,old);a.deepEqual(b.load(db),old);
 const h=shelter.get(old);a.ok(shelter.valid(h));a.equal(h.rooms[0].type,'generator');a.equal(old.shelter,undefined);
 const result=shelter.change(old,'build',1,'garden');
 a.ok(result.next);b.save(db,result.next);a.equal(b.load(db).level,5);a.equal(b.load(db).runs,16);
 db.setItem('bz.save','{');a.deepEqual(b.load(db),old)
});
test('room choices, credits, locked floor, upgrades and dismantling are transactional',()=>{
 let s={...zero,metal:60,food:8};const orig=structuredClone(s);
 a.ok(shelter.change(s,'build',4,'garden').error);
 let r=shelter.change(s,'build',1,'garden');a.deepEqual(s,orig);s=r.next;a.equal(s.metal,52);
 a.ok(shelter.change(s,'build',1,'clinic').error);
 s=shelter.change(s,'upgrade',1).next;a.equal(s.metal,40);a.equal(s.shelter.rooms[1].level,2);
 a.ok(shelter.change(s,'upgrade',1).error);
 s=shelter.change(s,'remove',1).next;a.equal(s.metal,50);a.equal(s.shelter.rooms[1],null);
 s=shelter.change(s,'expand').next;a.equal(s.metal,36);a.ok(s.shelter.expanded);
 a.ok(shelter.change(s,'expand').error);
 s=shelter.change(s,'build',4,'clinic').next;a.equal(s.metal,27);a.ok(shelter.valid(s.shelter));
 a.ok(shelter.change({...s,metal:0},'build',2,'workshop').error)
});
test('power shortages disable production until a generator is added, by slot order',()=>{
 let s={...zero,metal:200,shelter:shelter.fresh()};
 for(const [op,i,type] of [['build',1,'clinic'],['upgrade',1],['build',2,'garden'],['expand'],['build',3,'workshop']])s=shelter.change(s,op,i,type).next;
 let st=shelter.stats(s.shelter);a.deepEqual(st.online,[true,true,false,false,false,false]);a.equal(st.power,4);a.equal(st.used,4);a.equal(st.shield,35);a.equal(st.food,0);
 s=shelter.change(s,'build',4,'generator').next;st=shelter.stats(s.shelter);
 a.equal(st.power,8);a.equal(st.used,6);a.equal(st.food,3);a.equal(st.metal,2);
 s=shelter.change(s,'remove',0).next;st=shelter.stats(s.shelter);a.equal(st.online[2],false);a.equal(st.metal,0)
});
test('settling consumes food exactly once per secured run, hunger reduces morale without passive loss',()=>{
 let s={...zero,metal:25,food:4,shelter:shelter.fresh()};
 s=shelter.change(s,'build',1,'garden').next;s=shelter.change(s,'build',2,'workshop').next;
 const next=shelter.settle(s);a.equal(next.food,6);a.equal(next.metal,9);a.equal(next.shelter.day,1);a.equal(next.shelter.morale,74);a.equal(s.food,4);
 let hungry={...zero,shelter:{...shelter.fresh(),morale:35,mission:'complete'}};
 hungry=shelter.settle(hungry);a.equal(hungry.food,0);a.equal(hungry.shelter.morale,23);a.equal(hungry.shelter.last.fed,0);
 a.equal(shelter.settle(zero),zero)
});
test('malformed shelter extension is isolated from legacy resources',()=>{
 let s={...zero,metal:89,level:4,shelter:{...shelter.fresh(),rooms:[{},null,null,null,null,null]}};
 a.ok(b.valid(s));a.equal(shelter.valid(s.shelter),false);a.equal(shelter.get(s).rooms[0].type,'generator');
 a.equal(shelter.change(s,'build',1,'dorm').next.metal,83)
});
test('acceleration, braking, reverse and collision remain bounded',()=>{
 let p={x:5,y:5};const mover=(p,dx,dy)=>b.move(p,dx,dy,[]);
 const early=shelter.motion(p,1,0,1/60,mover);
 for(let i=0;i<30;i++)shelter.motion(p,1,0,1/60,mover);
 a.ok(early<.03&&p.vx>2.9);
 const previous=p.vx;shelter.motion(p,-1,0,1/60,mover);a.ok(p.vx<previous&&p.vx>0);
 for(let i=0;i<35;i++)shelter.motion(p,0,0,1/60,mover);a.equal(p.vx,0);a.equal(p.vy,0);
 let q={x:6,y:4};const h=shelter.fresh(),walls=shelter.obstacles(h,0);
 q={x:2.2,y:4};for(let i=0;i<60;i++)shelter.motion(q,1,-1,1/60,(p,dx,dy)=>shelter.move(p,dx,dy,walls));
 a.ok(shelter.free(q,walls)&&q.y>=3.3)
});
test('indoor scene freezes field, accepts movement and pauses/resumes without resetting loot',()=>{
 const {run,el}=game();
 run('loot.metal=9;world.relay.phase="charging";world.relay.time=1;enterBunker()');a.equal(run('engine.id'),'bunker');
 run('keys.KeyD=true;for(let i=0;i<60;i++)simulateInside(1/60);keys={};tick(.02)');
 a.ok(run('inside.player.x>3'));a.equal(run('world.relay.time'),1);a.equal(run('loot.metal'),9);
 a.ok(el.fire.hidden&&el.reload.hidden&&el.base.hidden);
 el.pause.onclick();a.equal(run('engine.id'),'pause');el.resume.onclick();a.equal(run('engine.id'),'bunker');
 run('leaveBunker()');a.equal(run('loot.metal'),9);a.equal(run('world.relay.time'),1);a.ok(!el.fire.hidden)
});
test('build dialog stores permanent rooms and never traps player inside a newly placed module',()=>{
 const {run,el,db}=game();
 run('commit({...s,metal:60,food:10});enterBunker();Object.assign(inside.player,Shelter.slots[1]);interact()');
 a.equal(run('engine.id'),'bunkerPanel');a.match(el.shelterHeading.textContent,/Bauplatz 2/);
 el.roomChoice1.onclick();a.equal(run('engine.id'),'bunker');a.equal(b.load(db).shelter.rooms[1].type,'garden');
 a.ok(run('Shelter.free(inside.player,Shelter.obstacles(Shelter.get(s),0))'));
 a.equal(b.load(db).metal,52);el.roomChoice1.onclick();a.equal(b.load(db).metal,52);
 run('Object.assign(inside.player,{x:10,y:6.25});interact()');
 a.equal(run('engine.id'),'bunkerPanel');el.roomChoice0.onclick();a.ok(b.load(db).shelter.expanded);
 run('interact()');a.equal(run('inside.floor'),1);run('Object.assign(inside.player,{x:10,y:6.25});interact()');a.equal(run('inside.floor'),0)
});
test('failed save keeps room and resources intact',()=>{
 const {run,el,db}=game();
 run('commit({...s,metal:60});enterBunker();Object.assign(inside.player,{x:6,y:3.5});interact()');
 db.setItem=()=>{throw Error('quota')};el.roomChoice1.onclick();
 a.equal(run('s.metal'),60);a.equal(run('s.shelter.rooms[1]'),null);a.equal(run('engine.id'),'bunkerPanel');a.match(el.shelterError.textContent,/Speichern fehlgeschlagen/)
});
test('rescue spawn is clear on 50 maps and no rescue duplicates after recruitment',()=>{
 for(let seed=47;seed<97;seed++){
  const w=b.world(seed),h={...shelter.fresh(),mission:'search'};shelter.prepareRescue(w,h);
  a.ok(b.free(w.rescue,w.walls,.23));const r=w.rescue;shelter.prepareRescue(w,h);a.equal(w.rescue,r)
 }
 const s=shelter.settle({...zero,shelter:{...shelter.fresh(),mission:'search'}},true);
 a.equal(s.shelter.mission,'complete');a.equal(shelter.people(s.shelter),2);
 const w=b.world(47);shelter.prepareRescue(w,s.shelter);a.equal(w.rescue,undefined)
});
test('full non-combat expedition: take request, walk to chest, escort Ivo, return and secure',()=>{
 const {run,el,db}=game();
 // Steer continuously with the same analog inputs used by the joystick, not teleports.
 const go=(x,y,inside=false)=>run(`(()=>{const target={x:${x},y:${y}},actor=${inside?'inside.player':'p'};
  for(let i=0;i<900&&BZ.dist(actor,target)>.6;i++){
   const dx=target.x-actor.x,dy=target.y-actor.y,k=Math.max(.001,Math.hypot(dx-dy,dx+dy));
   joy=[(dx-dy)/k,(dx+dy)/k];${inside?'simulateInside':'simulate'}(1/60)
  }
  joy=[0,0];for(let i=0;i<12;i++)${inside?'simulateInside':'simulate'}(1/60);
  return BZ.dist(actor,target)})()`);
 el.enterBunker.onclick();a.ok(go(5,6.4,true)<1);
 run('interact()');a.equal(run('engine.id'),'bunkerPanel');a.match(el.shelterHeading.textContent,/Mara/);
 el.roomChoice0.onclick();a.equal(b.load(db).shelter.mission,'search');
 a.ok(go(2,6.3,true)<1);run('interact()');a.equal(run('engine.id'),'game');
 a.ok(go(10.7,7.1)<1);run('interact()');a.equal(run('engine.id'),'loot');el.scrap.onclick();
 a.ok(go(12.45,5.55)<1);a.ok(run('loot.food>=1'));run('interact()');a.ok(run('world.rescue.found'));
 a.ok(go(8,8)<1);run('for(let i=0;i<100;i++)simulate(1/60)');
 a.ok(run('Shelter.ready(world,p)'));a.equal(run('gun.ammo'),12);a.ok(run('p.hp>0'));
 run('secure()');a.equal(b.load(db).shelter.mission,'complete');a.equal(b.load(db).runs,1);
 a.equal(run('world.rescue'),undefined);a.equal(run('loot.metal'),0);
 el.enterBunker.onclick();a.equal(run('inside.npcs.length'),2);
 a.equal(run('inside.npcs[1].id'),1)
});
test('death during rescue preserves accepted mission, makes Ivo available again',()=>{
 const {run}=game();run('commit({...s,shelter:{...Shelter.fresh(),mission:"search"}});reset();world.rescue.found=true;p.hp=0;simulate(1/60)');
 a.equal(run('s.shelter.mission'),'search');a.equal(run('world.rescue.found'),false)
});
test('supply request pays once per expedition and conserves stored resources',()=>{
 let s={...zero,food:12,shelter:{...shelter.fresh(),mission:'complete'}};
 s=shelter.change(s,'request').next;a.equal(s.food,8);a.equal(s.metal,3);a.equal(s.shelter.morale,90);
 a.ok(shelter.change(s,'request').error);s=shelter.settle(s);a.ok(shelter.change(s,'request').next)
});
test('residents patrol continuously without entering module colliders or teleporting between floors',()=>{
 const h={...shelter.fresh(),mission:'complete',expanded:true};
 for(const floor of [0,1]){
  const a0=shelter.create(h,floor);a.equal(a0.npcs.length,1);a.equal(a0.npcs[0].id,floor);
  const old={...a0.npcs[0]};
  for(let i=0;i<900;i++){shelter.advance(a0,h,0,0,1/60);a.ok(shelter.free(a0.npcs[0],shelter.obstacles(h,floor)))}
  a.ok(b.dist(old,a0.npcs[0])>.1)
 }
});
test('ventilation fades in only inside the bunker and follows the effects control',()=>{
 const values=[],sliders={music:{value:55},fx:{value:72}};
 class AC{
  constructor(){this.currentTime=0;this.state='running';this.sampleRate=64}
  createGain(){const i=values.length;values.push(0);return {connect(){},gain:{setTargetAtTime(v){values[i]=v}}}}
  createBuffer(){return {getChannelData:()=>new Float32Array(64)}}
  createBiquadFilter(){return {frequency:{},Q:{},connect(){}}}
  resume(){return Promise.resolve()}
  decodeAudioData(){return Promise.resolve({})}
  createBufferSource(){return {connect(){},start(){}}}
 }
 const sound=vm.runInNewContext(read('audio.js')+';Score',{window:{AudioContext:AC,addEventListener(){}},fetch:async()=>({arrayBuffer:async()=>[]}),document:{getElementById:id=>sliders[id],addEventListener(){}}});
 sound.setup();sound.unlock();a.equal(values[1],0);
 sound.change('bunker');a.ok(values[1]>.08);a.ok(values[2]>0);a.equal(values[3],0);
 sliders.fx.value=0;sliders.fx.oninput();a.equal(values[0],0);
 sound.change('field');a.equal(values[1],0)
});
const prog=require('./progression'),regions=require('./regions');
const rich=()=>({...zero,metal:300,food:30,progress:{...prog.fresh(),stock:{fiber:50,parts:50,data:50}}});
const change=(s,action,id)=>{const r=prog.change(s,action,id);a.ok(r.next,r.error);return r.next};
test('010 legacy save unchanged, optional progression valid and persisted',()=>{
 const db=storage();b.save(db,zero);a.deepEqual(b.load(db),zero);
 let s=change(rich(),'research','salvage');b.save(db,s);
 a.ok(prog.valid(b.load(db).progress));a.equal(b.load(db).metal,292);a.equal(prog.get(zero).equip,'pistol');
 a.deepEqual(prog.get({...s,progress:{...s.progress,stock:{fiber:-1,parts:2,data:0}}}),prog.fresh());
});
test('010 prerequisites and costs, craft then equip, no duplicate spending',()=>{
 let s=rich();a.ok(prog.change(s,'research','scatter').error);a.ok(prog.change(s,'craft','spread').error);
 s=change(s,'research','ballistics');s=change(s,'research','scatter');a.equal(s.metal,277);a.equal(s.progress.stock.parts,44);
 s=change(s,'craft','spread');a.equal(s.metal,260);a.equal(s.progress.stock.parts,39);
 a.ok(prog.change(s,'craft','spread').error);a.ok(prog.change(s,'research','scatter').error);
 s=change(s,'equip','spread');a.equal(s.progress.equip,'spread');a.equal(s.metal,260);
});
test('010 workshop must actually have power to unlock advanced weapons',()=>{
 let s=change(rich(),'research','ballistics');
 a.ok(prog.change(s,'research','repeater').error);s=shelter.change(s,'build',1,'workshop').next;
 a.ok(prog.facilityReady(s,['workshop',1]));a.ok(!prog.facilityReady(s,['workshop',2]));
 s=change(s,'research','repeater');s=shelter.change(s,'remove',0).next;
 a.ok(!prog.facilityReady(s,['workshop',1]));a.ok(prog.change(s,'craft','carbine').error);
 s=shelter.change(s,'build',0,'generator').next;s=shelter.change(s,'upgrade',1).next;
 a.ok(prog.facilityReady(s,['workshop',2]));s=change(s,'craft','carbine');a.ok(s.progress.owned.includes('carbine'));
});
test('010 regions gated by research and successfully secured contract',()=>{
 let s=rich();a.ok(prog.change(s,'travel','ash').error);
 s=change(s,'research','scout');s=change(s,'travel','ash');s=change(s,'research','optics');
 a.ok(prog.change(s,'research','signal').error);
 s=prog.secure(s,{metal:12,parts:5,data:4},{region:'ash',contract:{done:true},visited:new Set(['2,3'])});
 a.equal(s.progress.contracts.ash,1);a.equal(s.progress.stock.data,48);
 s=change(s,'research','signal');s=change(s,'travel','rift');a.equal(s.progress.region,'rift');a.ok(prog.valid(s.progress));
});
test('010 stable extended geography, distinct biomes and clear resource and mission sites',()=>{
 for(const id of prog.rids){
  const w=regions.create(47,id),w2=regions.create(48,id);
  a.equal(w.size,prog.regions[id].size);a.ok(w.size>34);a.ok(w.walls.length>100);a.ok(w.nodes.length>=40);
  a.equal(w.walls.extent,w.size);
  a.deepEqual(w.walls.map(q=>[q.x,q.y,q.kind]),w2.walls.map(q=>[q.x,q.y,q.kind]));
  a.deepEqual(w.nodes.map(q=>[q.x,q.y,q.nodeType]),w2.nodes.map(q=>[q.x,q.y,q.nodeType]));
  for(const q of [...w.nodes,...w.contract.steps,...w.enemies])a.ok(b.free(q,w.walls,.23));
  const clone=w.walls.slice();clone.extent=w.size;
  const rand=b.rng(319);
  for(let i=0;i<200;i++){const p={x:rand()*w.size,y:rand()*w.size},q={x:p.x+rand()*5,y:p.y+rand()*5};a.equal(b.free(p,w.walls),b.free(p,clone));a.equal(b.clear(p,q,w.walls),b.clear(p,q,clone))}
 }
});
test('010 resource collection cancels safely and cannot duplicate',()=>{
 const w=regions.create(47),q=w.nodes[0],p={x:q.x,y:q.y},bag={fiber:0};
 a.ok(regions.begin(w,p,q,bag,prog.fresh()).started);
 a.match(regions.advance(w,{x:p.x+4,y:p.y},bag,3,{}).message,/abgebrochen/);a.equal(bag.fiber,0);
 a.ok(regions.begin(w,p,q,bag,prog.fresh()).started);a.ok(regions.advance(w,p,bag,3,{}).complete);a.equal(bag.fiber,q.amount);
 a.ok(regions.begin(w,p,q,bag,prog.fresh()).error);a.equal(bag.fiber,q.amount);
});
test('010 complete multi-step industrial contract consumes parts once and pays once',()=>{
 const w=regions.create(47,'ash'),bag={parts:0,metal:0,data:0},q=w.contract.steps[0];
 a.ok(regions.begin(w,q,q,bag,prog.fresh()).error);bag.parts=2;
 for(const site of w.contract.steps){a.ok(regions.begin(w,site,site,bag,prog.fresh()).started);a.ok(regions.advance(w,site,bag,4,{}).complete)}
 a.ok(w.contract.done);a.equal(regions.marker(w),null);a.equal(bag.parts,5);a.equal(bag.metal,12);a.equal(bag.data,4);
 a.ok(regions.begin(w,q,q,bag,prog.fresh()).error);a.equal(bag.metal,12);
});
test('010 persisted map discovery, overflow rejected, carry upgrade',()=>{
 const w=regions.create(47);regions.reveal(w,{x:52,y:52},true);let s=prog.secure(zero,{fiber:5,parts:3},w);
 a.ok(prog.get(s).explored.north.includes('13,13'));a.equal(s.progress.stock.parts,3);
 s=prog.secure(s,{},w);a.equal(s.progress.explored.north.length,w.visited.size);
 a.throws(()=>prog.secure({...s,progress:{...s.progress,stock:{...s.progress.stock,parts:max}}},{parts:1},w));
 a.equal(prog.limit(prog.fresh()),45);a.equal(prog.limit(change(rich(),'research','salvage').progress),65);
 a.equal(prog.weight({metal:10,parts:2}),13)
});
test('010 weapon shot fan, reserve, long range and piercing',()=>{
 const {run}=game();
 run('p.x=12;world.walls=[];world.enemies=[];gun=Combat.make("spread");Combat.shoot(gun,p,world,loot,{x:1,y:0})');
 a.equal(run('gun.bullets.length'),5);a.equal(run('gun.ammo'),4);a.ok(run('gun.bullets[0].dy!==gun.bullets[4].dy'));
 run('gun.ammo=1;gun.reserve=2;Combat.reload(gun);Combat.step(gun,p,world,2,()=>{})');
 a.equal(run('gun.ammo'),3);a.equal(run('gun.reserve'),0);a.equal(run('Combat.reload(gun)'),false);
 run('world.enemies=[{x:22,y:8,hp:8,max:8}];gun=Combat.make("needle");Combat.shoot(gun,p,world,loot,null);Combat.step(gun,p,world,.3,()=>{})');
 a.equal(run('world.enemies[0].hp'),4);
 run('world.enemies=[{x:14,y:8,hp:8,max:8},{x:17,y:8,hp:8,max:8}];gun=Combat.make("ion");Combat.shoot(gun,p,world,loot,null);Combat.step(gun,p,world,.2,()=>{})');
 a.equal(run('world.enemies[0].hp'),5);a.equal(run('world.enemies[1].hp'),5);
});
test('010 ranged opponent locks position, dodge and hit',()=>{
 const {run}=game();run('world.walls=[];p.x=18;p.y=15;world.enemies=[{x:21,y:15,hp:4,max:4,variant:"shooter"}];Combat.enemies(gun,p,world,loot,.01,()=>{})');
 a.ok(run('world.enemies[0].aimAt.x===18'));run('p.y+=1.5;Combat.enemies(gun,p,world,loot,1,()=>{})');a.equal(run('p.hp'),100);
 run('world.enemies[0].cool=0;Combat.enemies(gun,p,world,loot,.01,()=>{});Combat.enemies(gun,p,world,loot,1,()=>{})');a.equal(run('p.hp'),83)
});
test('010 walk to near-home fiber node, gather, return and persist via actual controls',()=>{
 const {run,el,db}=game();
 const go=(x,y)=>run(`(()=>{const target={x:${x},y:${y}};for(let i=0;i<900&&BZ.dist(p,target)>.4;i++){
  const dx=target.x-p.x,dy=target.y-p.y,k=Math.max(.001,Math.hypot(dx-dy,dx+dy));joy=[(dx-dy)/k,(dx+dy)/k];simulate(1/60)
 }joy=[0,0];for(let i=0;i<12;i++)simulate(1/60);return BZ.dist(p,target)})()`);
 const pos=JSON.parse(run('JSON.stringify(world.nodes[0])'));a.ok(go(pos.x,pos.y)<1);
 el.interact.onclick();a.ok(run('!!world.work'));run('for(let i=0;i<120;i++)simulate(1/60)');
 a.equal(run('loot.fiber'),pos.amount);a.ok(go(8,8)<1);run('secure()');
 a.equal(b.load(db).progress.stock.fiber,pos.amount);a.equal(run('loot.fiber'),0);
});
test('010 lab UI transactions, atlas pauses simulation and travel preserves carried loot',()=>{
 const {run,el,db}=game();
 run('commit({...s,metal:100,progress:{...Progress.fresh(),stock:{fiber:10,parts:10,data:10}}})');
 el.openLab.onclick();a.equal(run('engine.id'),'lab');el.tech9.onclick();a.ok(b.load(db).progress.tech.includes('scout'));
 el.tabRegions.onclick();a.ok(!el.regionAction1.disabled);
 run('loot.parts=1');el.regionAction1.onclick();a.equal(run('world.region'),'north');a.equal(run('loot.parts'),1);
 run('loot.parts=0');el.regionAction1.onclick();a.equal(run('world.region'),'ash');a.equal(run('world.size'),78);
 el.labClose.onclick();el.atlasOpen.onclick();a.equal(run('engine.id'),'atlas');const time=run('t');run('simulate(1)');a.equal(run('t'),time);el.atlasClose.onclick();
 a.equal(run('engine.id'),'game');a.equal(b.load(db).progress.region,'ash')
});
test('010 all resource sites and mission stages reachable over half-cell navigation grid',()=>{
 for(const id of prog.rids){
  const w=regions.create(47,id),N=w.size*2,seen=new Uint8Array(N*N),queue=[],idx=(x,y)=>x+y*N;
  const x=Math.round(b.home.x*2),y=Math.round(b.home.y*2);queue.push([x,y]);seen[idx(x,y)]=1;
  for(let j=0;j<queue.length;j++){let [x,y]=queue[j];for(let [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   if(u<0||v<0||u>=N||v>=N||seen[idx(u,v)])continue;
   if(b.free({x:u/2,y:v/2},w.walls,.24)&&b.clear({x:x/2,y:y/2},{x:u/2,y:v/2},w.walls,.24)){seen[idx(u,v)]=1;queue.push([u,v])}
  }}
  const reachable=q=>{for(let x=Math.floor(q.x*2)-2;x<=Math.ceil(q.x*2)+2;x++)for(let y=Math.floor(q.y*2)-2;y<=Math.ceil(q.y*2)+2;y++)if(seen[idx(x,y)]&&b.dist({x:x/2,y:y/2},q)<1.55&&b.clear({x:x/2,y:y/2},q,w.walls))return true;return false};
  a.ok([...w.nodes,...w.contract.steps].every(reachable),id);
 }
});
const living=require('./living');
function livingWorld(seed=47,region='north',s=zero){const w=regions.create(seed,region);living.create(w,seed,s);return w}
test('011 save extension preserves old progression and validates world state',()=>{
 const w=livingWorld(),old=change(rich(),'research','salvage'),db=storage();
 a.deepEqual(living.get(old),living.fresh());w.life.clock=106.5;w.life.rep.wardens=2;w.life.events=1;
 const next=living.secure(old,w);b.save(db,next);a.equal(b.load(db).life.rep.wardens,2);a.equal(b.load(db).life.clock,106.5);
 a.deepEqual(b.load(db).progress,old.progress);a.equal(b.load(db).metal,old.metal);
 a.deepEqual(living.get({...next,life:{...next.life,rep:{wardens:-1,nomads:0}}}),living.fresh())
});
test('011 two faction camps and four mobile neutral actors across all regions',()=>{
 for(const id of prog.rids){
  const w=livingWorld(47,id);a.equal(w.life.camps.length,2);a.equal(w.life.npcs.length,4);
  const old=w.life.npcs.map(n=>({...n}));
  for(let i=0;i<600;i++){
   living.step(w,b.home,1/60);
   for(const n of w.life.npcs)a.ok(b.free(n,w.walls,.23))
  }
  a.ok(w.life.npcs.every((n,i)=>b.dist(n,old[i])>.1));
 }
});
test('011 time, weather and effects deterministic; night and fog are distinguishable',()=>{
 const w=livingWorld();a.equal(living.conditions(w.life).time,'08:00');
 for(let i=0;i<600;i++)living.step(w,b.home,1/60);
 a.equal(living.conditions(w.life).phase,'Tag');a.ok(w.life.clock>89.9);
 for(const clock of [0,20,225,230]){w.life.clock=clock;a.ok(living.conditions(w.life).night>.5)}
 w.life.clock=120;w.life.weather='fog';a.equal(living.conditions(w.life).reveal,.64);a.equal(living.conditions(w.life).enemySight,7);
 w.life.weather='storm';a.ok(living.conditions(w.life).sprint>1);
 const choices=new Set();for(let i=0;i<25;i++)choices.add(living.weatherAt(51,i,'north'));
 a.equal(choices.size,3)
});
test('011 offers cost carried goods once, reputation only persists on extraction',()=>{
 const w=livingWorld(),npc=w.life.npcs[0],bag={metal:0,food:4,fiber:0,parts:0,data:0};
 const offer=living.offers(w,zero,npc)[0];
 a.equal(living.act(w,b.home,zero,bag,npc,offer.key).error,'Zu weit entfernt');
 a.ok(living.act(w,npc,zero,bag,npc,offer.key).notice);
 a.equal(bag.food,1);a.equal(bag.parts,2);a.equal(bag.data,1);a.equal(living.get(zero).rep.wardens,0);
 a.ok(living.act(w,npc,zero,bag,npc,offer.key).error);a.equal(bag.parts,2);
 const s=living.secure(zero,w);a.equal(s.life.rep.wardens,1);a.equal(s.life.trades,1);a.ok(living.pending(w))
});
test('011 faction reputation gates specialist goods and exclusive partnership',()=>{
 let s={...zero,life:{...living.fresh(),rep:{wardens:6,nomads:6}}},w=livingWorld(47,'north',s);
 const npc=w.life.npcs[0],bag={metal:10,food:5,fiber:5,parts:5,data:0},o=living.offers(w,s,npc);
 a.equal(o[0].cost.food,2);a.equal(o[2].locked,false);a.ok(o[3].patron);
 a.ok(living.act(w,npc,s,bag,npc,o[3].key).notice);a.equal(living.perks(s).shield,0);
 const other=w.life.npcs.find(n=>n.faction==='nomads'&&n.role==='trader');
 a.ok(living.offers(w,s,other)[3].locked);s=living.secure(s,w);a.equal(s.life.patron,'wardens');a.equal(living.perks(s).shield,15);
 w=livingWorld(48,'north',s);const n=w.life.npcs.find(n=>n.faction==='nomads'&&n.role==='trader');a.ok(living.act(w,n,s,bag,n,living.offers(w,s,n)[3].key).notice);
 s=living.secure(s,w);a.equal(s.life.patron,'nomads');a.deepEqual(living.perks(s),{shield:0,weight:15})
});
test('011 timed events appear, expiry removes marker, and choice is mutually exclusive',()=>{
 const w=livingWorld(47),bag={metal:0,food:3,fiber:3,parts:0,data:0};
 for(let i=0;i<1501;i++)living.step(w,b.home,1/60);
 const q=w.life.event;a.ok(q&&!q.done);a.equal(living.events[q.def].id,'courier');w.life.tracked=true;a.equal(living.marker(w),q);
 const choices=living.offers(w,zero,q);a.ok(living.act(w,q,zero,bag,q,choices[0].key).notice);a.equal(bag.parts,3);a.equal(bag.food,1);a.equal(w.life.rep.nomads,2);
 a.ok(living.act(w,q,zero,bag,q,choices[1].key).error);a.equal(w.life.events,1);a.equal(living.marker(w),null);
 living.step(w,b.home,1/60);a.equal(w.life.event,null);a.equal(living.secure(zero,w).life.events,1);
 const second=livingWorld(48);second.life.age=25;living.step(second,b.home,1/60);second.life.event.left=.01;second.life.tracked=true;
 living.step(second,b.home,.02);a.equal(second.life.event,null);a.equal(living.marker(second),null);a.equal(second.life.events,0)
});
test('011 all event types and choices yield positive rewards without negative goods',()=>{
 for(let seed=47;seed<50;seed++){
  const w=livingWorld(seed),bag={metal:10,food:10,fiber:10,parts:10,data:10};
  w.life.age=25;living.step(w,b.home,1/60);const q=w.life.event,o=living.offers(w,zero,q)[0];
  a.ok(b.free(q,w.walls,.23));a.ok(living.act(w,q,zero,bag,q,o.key).notice);a.ok(Object.values(bag).every(n=>n>=0));a.equal(w.life.events,1)
 }
});
test('011 encounter and atlas UI, actual secure transaction, pause and death',()=>{
 const {run,el,db}=game();
 run('loot.food=4;const trader=world.life.npcs[0];Object.assign(p,{x:trader.x,y:trader.y});interact()');
 a.equal(run('engine.id'),'encounter');a.match(el.encounterName.textContent,/Rhea/);const clock=run('world.life.clock');
 run('simulate(2)');a.equal(run('world.life.clock'),clock);el.encounterOption0.onclick();
 a.equal(run('loot.parts'),2);a.equal(run('world.life.rep.wardens'),1);
 el.encounterClose.onclick();run('Object.assign(p,BZ.home);secure()');
 a.equal(b.load(db).life.rep.wardens,1);a.equal(b.load(db).life.trades,1);a.equal(b.load(db).progress.stock.parts,2);
 run('world.life.age=25;simulate(1/60)');el.atlasOpen.onclick();a.ok(!el.trackEvent.hidden);el.trackEvent.onclick();a.ok(run('world.life.tracked'));
 el.atlasClose.onclick();run('world.life.rep.nomads=2;loot.data=5;p.hp=0;simulate(1/60)');
 a.equal(run('world.life.rep.nomads'),0);a.equal(b.load(db).life.rep.nomads,0);a.equal(run('loot.data'),0)
});
test('011 storm reduces sprint endurance and fog reduces map reveal',()=>{
 const {run}=game();run('world.life.age=0;world.life.weather="clear";keys.ShiftLeft=true;joy=[1,0];simulate(1)');
 const normal=run('p.stamina');a.equal(normal,76);
 // Find a deterministic storm at the next weather boundary.
 run('world.life.seed=Array.from({length:500},(_,i)=>i).find(i=>Living.weatherAt(49,i,world.region)==="storm");world.life.age=49;p.stamina=100;keys.ShiftLeft=true;sprintOn=true;joy=[1,0];simulate(1)');
 a.ok(run('p.stamina')<normal);
 const w=regions.create(47);w.visited.clear();regions.reveal(w,{x:35,y:35},false,.64);const fog=w.visited.size;
 w.visited.clear();regions.reveal(w,{x:35,y:35},false,1);a.ok(fog<w.visited.size)
});
test('011 weather audio uses independent effects bus and fades out indoors',()=>{
 const levels=[],sliders={music:{value:55},fx:{value:72}};
 class AC{constructor(){this.currentTime=0;this.state='running';this.sampleRate=64}createGain(){const i=levels.length;levels.push(0);return {connect(){},gain:{setTargetAtTime(v){levels[i]=v}}}}createBuffer(){return {getChannelData:()=>new Float32Array(64)}}createBiquadFilter(){return {frequency:{},Q:{},connect(){}}}resume(){return Promise.resolve()}decodeAudioData(){return Promise.resolve({})}createBufferSource(){return {connect(){},start(){}}}}
 const sound=vm.runInNewContext(read('audio.js')+';Score',{window:{AudioContext:AC,addEventListener(){}},fetch:async()=>({arrayBuffer:async()=>[]}),document:{getElementById:id=>sliders[id],addEventListener(){}}});
 sound.setup();sound.unlock();sound.change('field');const baseline=levels[4];sound.weather('storm');a.ok(levels[4]>baseline);sound.change('bunker');a.equal(levels[4],0)
});
test('011 faction camps, all patrol route stops and first three event spawn positions reachable',()=>{
 for(const id of prog.rids){
  const w=livingWorld(47,id),N=w.size*2,seen=new Uint8Array(N*N),queue=[],idx=(x,y)=>x+y*N;
  const x=Math.round(b.home.x*2),y=Math.round(b.home.y*2);queue.push([x,y]);seen[idx(x,y)]=1;
  for(let j=0;j<queue.length;j++){let [x,y]=queue[j];for(let [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   if(u<0||v<0||u>=N||v>=N||seen[idx(u,v)])continue;
   if(b.free({x:u/2,y:v/2},w.walls,.24)&&b.clear({x:x/2,y:y/2},{x:u/2,y:y/2},w.walls,.24)){seen[idx(u,v)]=1;queue.push([u,v])}
  }}
  const reachable=q=>{for(let x=Math.floor(q.x*2)-2;x<=Math.ceil(q.x*2)+2;x++)for(let y=Math.floor(q.y*2)-2;y<=Math.ceil(q.y*2)+2;y++)if(seen[idx(x,y)]&&b.dist({x:x/2,y:y/2},q)<1.55&&b.clear({x:x/2,y:y/2},q,w.walls))return true;return false};
  a.ok([...w.life.camps,...w.life.npcs.flatMap(n=>n.route)].every(reachable),id);
  for(let j=0;j<3;j++){w.life.event=null;w.life.age=w.life.nextEvent;living.step(w,b.home,1/60);a.ok(w.life.event&&reachable(w.life.event),id+' event '+j)}
 }
});
const hardship=require('./hardship'),supply012=require('./supply');
function hardWorld(s=zero,id='north',seed=47){const w=regions.create(seed,id);supply012.prepare(w,seed);hardship.prepare(w,s);return w}
test('012 lower loot, finite starter ammunition, increasing research and expansion costs',()=>{
 const plain=regions.create(47);supply012.prepare(plain,47);const w=hardWorld();
 a.ok(w.items[0].metal<plain.items[0].metal);a.ok(w.items[0].scrap<plain.items[0].scrap);
 a.equal(prog.weapons.pistol.reserve,24);a.equal(prog.tech.find(n=>n.id==='salvage').cost.metal,8);
 a.equal(prog.weapons.ion.cost.metal,46);a.equal(hardship.costLevel(6),65);
 a.equal(w.relay.required,12);a.equal(hardWorld(zero,'rift').relay.required,16)
});
test('012 depleted fixed sites survive extraction, reload and region trips, and recover with field activity',()=>{
 const w=hardWorld(),q=w.items[0],n=w.nodes[0];hardship.mark(w,q);hardship.mark(w,n);
 let s=hardship.secure(zero,w);a.ok(hardship.valid(s.hardship));const db=storage();b.save(db,s);s=b.load(db);
 const again=hardWorld(s,'north',48);a.ok(!again.items.some(o=>o.hardKey===q.hardKey));a.ok(again.nodes.find(o=>o.hardKey===n.hardKey).gathered);
 const ash=hardWorld(s,'ash',48);a.ok(ash.items.some(o=>o.hardKey===q.hardKey));
 for(let i=0;i<2400;i++)hardship.advance(again,b.home,.1,true);
 a.equal(again.hard.field,s.hardship.field);
 for(let i=0;i<2400;i++)hardship.advance(again,{x:25,y:25},.1,false);
 a.equal(again.hard.field,s.hardship.field);
 for(let i=0;i<2500;i++)hardship.advance(again,{x:25,y:25},.1,true);
 s=hardship.secure(s,again);const recovered=hardWorld(s,'north',49);a.ok(recovered.items.some(o=>o.hardKey===q.hardKey));a.ok(!recovered.nodes.find(o=>o.hardKey===n.hardKey).gathered)
});
test('012 actual chest and resource collection cannot be reset by repeatedly securing on the spot',()=>{
 const {run,db}=game();const key=run('world.items[0].hardKey');
 run('Object.assign(p,{x:10.7,y:7.1});interact();finish("scrap");Object.assign(p,BZ.home);secure()');
 a.ok(b.load(db).hardship.depleted.north[key]>0);a.equal(run('world.items.some(q=>q.hardKey==='+JSON.stringify(key)+')'),false);
 const node=JSON.parse(run('JSON.stringify(world.nodes[0])'));
 run('Object.assign(p,{x:'+node.x+',y:'+node.y+'});interact();for(let i=0;i<130;i++)simulate(1/60);Object.assign(p,BZ.home);secure()');
 a.ok(b.load(db).hardship.depleted.north[node.hardKey]>0);a.ok(run('world.nodes[0].gathered'))
});
test('012 fewer rewards for repeat regional contract, full rewards on first attempt',()=>{
 const s={...zero,progress:{...prog.fresh(),contracts:{north:1,ash:0,rift:0}}};
 const run=s=>{const w=hardWorld(s),loot={metal:0,food:0,parts:0,data:0};for(const q of w.contract.steps){a.ok(regions.begin(w,q,q,loot,prog.get(s)).started);a.ok(regions.advance(w,q,loot,6,{}).complete)}return loot};
 const first=run(zero),repeat=run(s);a.equal(first.metal,7);a.equal(repeat.metal,3);a.ok(repeat.parts<first.parts)
});
test('012 armor must be outmaneuvered or broken; health still finite',()=>{
 const w=hardWorld(zero,'rift'),e={x:20,y:20,variant:'guard',hp:5,max:5};hardship.decorate(w,e,3);
 e.tactics.fx=1;e.tactics.fy=0;
 a.equal(e.tactics.plates,3);a.equal(hardship.hitPower(e,{power:1,dx:-1,dy:0}),0);a.equal(e.tactics.plates,2);
 a.equal(hardship.hitPower(e,{power:1,dx:1,dy:0}),1);a.equal(e.tactics.plates,2);
 e.wind=.4;a.equal(hardship.hitPower(e,{power:1,dx:-1,dy:0}),1);a.equal(e.tactics.plates,2)
});
test('012 shooting alerts actual enemies and they pursue the last known position without clipping',()=>{
 const w=hardWorld();w.walls=[];w.walls.extent=62;
 const p={x:16,y:16},e={x:23,y:16,hp:3,max:3,variant:'runner'};w.enemies=[e];hardship.decorate(w,e);
 hardship.noise(w,p,8);a.ok(e.tactics.alert>0);a.deepEqual(e.tactics.last,p);const old={...e};
 for(let i=0;i<80;i++){hardship.chase(w,e,p,1/60,10);a.ok(b.free(e,w.walls))}
 a.ok(b.dist(e,p)<b.dist(old,p)-2)
});
test('012 safe zone prevents risk-free shooting, finite reserve and bloom punish moving fire',()=>{
 const {run}=game();run('world.walls=[];world.enemies=[];aimStick={x:1,y:0};fire()');a.equal(run('gun.ammo'),12);
 run('p.x=12;p.vx=3;fire()');a.equal(run('gun.ammo'),11);a.ok(run('gun.bloom>0'));a.ok(run('Math.abs(gun.bullets[0].dx-Math.SQRT1_2)>.01'));
 run('gun.delay=0;gun.ammo=1;gun.reserve=0;fire();for(let i=0;i<150;i++)Combat.step(gun,p,world,1/60,()=>{})');
 a.equal(run('gun.ammo'),0);a.equal(run('gun.reserve'),0);a.equal(run('Combat.reload(gun)'),false)
});
test('012 actual tactically initialized runner attack is dangerous and dodge remains possible',()=>{
 const {run}=game();run('p.x=18;p.y=15;world.walls=[];world.hard.risk=3;world.enemies=[{x:18.9,y:15,variant:"runner",max:3,hp:3}];Hardship.decorate(world,world.enemies[0]);Combat.enemies(gun,p,world,loot,.01,()=>{})');
 a.ok(run('world.enemies[0].wind>0'));
 run('p.y=17;Combat.enemies(gun,p,world,loot,.31,()=>{})');a.equal(run('p.hp'),100);
 run('p.y=15;world.enemies[0].cool=0;Combat.enemies(gun,p,world,loot,.01,()=>{});Combat.enemies(gun,p,world,loot,.31,()=>{})');a.equal(run('p.hp'),77)
});
test('012 field treatment consumes food only after holding still; interrupted healing and hunger',()=>{
 const {run,el}=game();run('p.x=12;p.y=12;world.walls=[];world.enemies=[];p.hp=50;loot.food=5;heal()');
 a.ok(run('p.treatment>0'));a.equal(run('loot.food'),5);
 run('joy=[1,0];simulate(.1)');a.equal(run('p.treatment'),0);a.equal(run('loot.food'),5);
 run('joy=[0,0];p.vx=p.vy=0;heal();for(let i=0;i<101;i++)simulate(1/60)');
 a.equal(run('p.hp'),75);a.equal(run('loot.food'),2);
 run('p.hunger=20');el.eat.onclick();a.equal(run('p.hunger'),58);a.equal(run('loot.food'),1);
 run('p.hunger=0;p.hp=60;simulate(1)');a.ok(run('p.hp<60'))
});
test('012 workshop reserve purchase is atomic and only at base',()=>{
 const {run,el,db}=game();run('commit({...s,metal:10,progress:{...Progress.fresh(),stock:{parts:3,fiber:0,data:0}}});gun.reserve=0');
 el.openLab.onclick();el.tabArsenal.onclick();el.resupply.onclick();a.equal(run('gun.reserve'),18);a.equal(b.load(db).metal,7);a.equal(b.load(db).progress.stock.parts,2);
 db.setItem=()=>{throw Error('quota')};el.resupply.onclick();a.equal(run('gun.reserve'),18);a.equal(run('s.metal'),7)
});
test('012 death loses volatile work, leaves secured progress and records death count',()=>{
 const {run,db}=game();run('commit({...s,metal:20});loot.parts=5;Hardship.mark(world,world.nodes[0]);p.hp=0;simulate(1/60)');
 a.equal(b.load(db).metal,20);a.equal(b.load(db).hardship.death,1);a.equal(run('loot.parts'),0);a.equal(run('world.nodes[0].gathered'),false)
});
test('012 repeated successful relay claims are recorded and pay less on later runs',()=>{
 const w=hardWorld(),s=hardship.secure(zero,Object.assign(w,{hard:{...w.hard,relayClaim:true}}));
 a.equal(s.hardship.relay.north,1);const second=hardWorld(s);a.ok(second.hard.repeatRelay);
 const first=hardWorld(),complete=w=>{w.relay.phase='charging';w.relay.time=w.relay.required;w.relay.reinforced=true;supply012.charge(w,w.relay,0);return w.gold.metal};
 a.ok(complete(second)<complete(first))
});
test('012 actual motion slows while firing and reloading, exposing careless kiting',()=>{
 const sample=(mode)=>{const {run}=game();return run(`p.x=18;p.y=18;world.walls=[];world.enemies=[];joy=[1,0];${mode==='fire'?'keys.Space=true;aimStick={x:1,y:0};':mode==='reload'?'gun.reload=1.18;':''}const x0=p.x,y0=p.y;for(let i=0;i<48;i++)simulate(1/60);Math.hypot(p.x-x0,p.y-y0)`)};
 const normal=sample('normal'),fire=sample('fire'),reload=sample('reload');a.ok(fire<normal*.8);a.ok(reload<normal*.9)
});
test('012 actual multi-opponent encounter punishes stationary firing',()=>{
 const {run,db}=game();
 run('p.x=24;p.y=24;world.hard.risk=3;world.walls=[];world.walls.extent=62;world.enemies=[{x:27,y:24,variant:"runner",hp:3,max:3},{x:24,y:27,variant:"guard",hp:5,max:5},{x:28,y:26,variant:"shooter",hp:3,max:3},{x:21,y:24,variant:"runner",hp:3,max:3}];world.enemies.forEach((e,i)=>Hardship.decorate(world,e,i));keys.Space=true;for(let i=0;i<600&&!Hardship.get(s).death;i++)simulate(1/60);keys={};');
 a.ok(run('Hardship.get(s).death>0||p.hp<35'));a.ok(!b.load(db).metal)
});

const fort=require('./fortify');
function fortWorld(s){const w=hardWorld(s);living.create(w,47,s);fort.prepare(w,s);return w}
function fortSave(){return {...zero,runs:2,metal:80,progress:{...prog.fresh(),stock:{fiber:20,parts:20,data:20}}}}
function freeCell(w,s,type='wall',p=b.home){return Array.from({length:81},(_,i)=>i).find(i=>!fort.placeError(w,fort.get(s),i,type,p))}
test('013 old saves retain stock and gain no structures until built',()=>{
 const s=fortSave(),w=fortWorld(s);a.equal(fort.get(s).core,100);a.equal(w.fort.objects.length,0);a.equal(s.metal,80);a.ok(fort.valid(fort.get(s)));a.equal(fort.get({...s,fortify:{version:1,core:-50}}).core,100)
});
test('013 grid builds permanent collision, rejects occupied sites and leaves two escape routes',()=>{
 let s=fortSave(),w=fortWorld(s),cell=freeCell(w,s);a.ok(fort.change(s,w,b.home,'build',40,'wall').error);
 const result=fort.change(s,w,b.home,'build',cell,'wall');a.equal(result.next.metal,s.metal-5);s=result.next;fort.sync(w,s);
 const q=fort.pos(cell);a.ok(!b.free(q,w.walls));a.ok(fort.escapeRoute(w.walls));a.ok(fort.change(s,w,b.home,'build',cell,'wall').error);
 w=fortWorld(s);a.ok(!b.free(q,w.walls));a.ok(w.fort.objects.some(o=>o.cell===cell));
 a.ok(fort.change({...s,metal:0},w,b.home,'build',freeCell(w,s),'wall').error)
});
test('013 physical doors open and close locally without entombing a player',()=>{
 let s=fortSave(),w=fortWorld(s),cell=freeCell(w,s,'door');s=fort.change(s,w,b.home,'build',cell,'door').next;fort.sync(w,s);
 const q=fort.pos(cell),near={x:q.x,y:q.y+1.08};
 a.ok(!b.free(q,w.walls));a.ok(fort.change(s,w,b.home,'toggle',cell).error);
 s=fort.change(s,w,near,'toggle',cell).next;fort.sync(w,s);a.ok(b.free(q,w.walls));
 a.ok(fort.change(s,w,q,'toggle',cell).error);
 s=fort.change(s,w,near,'toggle',cell).next;fort.sync(w,s);a.ok(!b.free(q,w.walls))
});
test('013 damaged structures reduce collision and must be rebuilt before blocking again',()=>{
 let s=fortSave(),w=fortWorld(s),cell=freeCell(w,s);s=fort.change(s,w,b.home,'build',cell,'wall').next;s.fortify.parts[0].hp=0;fort.sync(w,s);a.ok(b.free(fort.pos(cell),w.walls));
 const r=fort.change(s,w,b.home,'repair',cell);a.equal(r.next.fortify.parts[0].hp,90);a.equal(r.next.metal,s.metal-5);fort.sync(w,r.next);a.ok(!b.free(fort.pos(cell),w.walls));
});
test('013 powered structures compete with existing rooms and damage reduces supply',()=>{
 let s=fortSave(),w=fortWorld(s);
 for(const type of ['trap','lamp']){s=fort.change(s,w,b.home,'build',freeCell(w,s,type),type).next;fort.sync(w,s)}
 a.equal(fort.power(s).online.length,2);
 s={...s,shelter:{...shelter.fresh(),expanded:true,rooms:[{type:'generator',level:1},{type:'clinic',level:1},{type:'workshop',level:1},{type:'garden',level:1},null,null]}};
 a.equal(fort.power(s).online.length,0);
 s.fortify.core=20;a.equal(shelter.stats(s.shelter,20).power,2);a.ok(!prog.facilityReady(s,['workshop',1]));
 const repaired=fort.change(s,w,b.home,'repairCore').next;a.equal(repaired.fortify.core,45)
});
test('013 raid warning persists, quitting costs integrity and next raid requires real secured runs',()=>{
 let s=fortSave(),w=fortWorld(s);a.ok(fort.available(s,w,b.home));a.ok(!fort.available({...s,runs:1},w,b.home));
 s=fort.start(s,w,b.home).next;a.equal(s.fortify.nextRun,4);a.ok(s.fortify.active);
 const lost=fort.interrupted(s);a.equal(lost.fortify.core,76);a.equal(lost.fortify.losses,1);a.ok(!lost.fortify.active);a.equal(fort.interrupted(lost),lost);a.ok(!fort.available(lost,w,b.home));
});
test('013 real undefended attack damages the core and never generates free loot',()=>{
 let s=fortSave(),w=fortWorld(s);const p={...b.home,hp:100};s=fort.start(s,w,p).next;fort.begin(w,s);
 const initial=w.items.length;let r;
 for(let i=0;i<60*80;i++){r=fort.advance(w,s,p,{shield:0},1/60,()=>{});if(r?.done!==undefined)break}
 a.equal(r?.done,false);a.ok(w.fort.state.core<100);a.equal(w.items.length,initial);
 const next=fort.finish(s,w,false);a.equal(next.metal,s.metal);a.equal(next.fortify.losses,1);a.ok(!next.fortify.active)
});
test('013 raider attacks a solid obstruction and broken part loses collision',()=>{
 let s=fortSave(),w=fortWorld(s),cell=freeCell(w,s);s=fort.change(s,w,b.home,'build',cell,'wall').next;fort.sync(w,s);s=fort.start(s,w,b.home).next;fort.begin(w,s);
 const q=fort.pos(cell),e={...q,x:q.x,y:q.y-.95,raid:true,hp:100,max:100,variant:'guard',wind:.01,attack:cell,cool:0,raidId:1};
 w.enemies=[e];w.fort.raid.phase='fight';w.fort.raid.left=60;for(let i=0;i<8;i++){e.attack=cell;e.wind=.01;fort.advance(w,s,{x:8,y:8,hp:100},{shield:0},.02,()=>{})}
 a.equal(w.fort.state.parts[0].hp,0);a.ok(b.free(q,w.walls))
});
test('013 player cannot pass through a live opponent',()=>{
 const w={walls:[],enemies:[{x:12,y:8,hp:2}]},p={x:11,y:8};fort.movePlayer(p,2,0,w);a.ok(p.x<11.51);fort.movePlayer(p,0,.75,w);fort.movePlayer(p,2,0,w);a.ok(p.x>12)
});
test('013 real UI build, raid start and re-entry restrictions; damaged runtime is saved',()=>{
 const {run,el,db}=game();run('s={...s,runs:2,metal:50,progress:{...Progress.fresh(),stock:{fiber:10,parts:10,data:10}}};commit(s);reset();openFort()');
 a.equal(run('engine.id'),'fortPanel');const cell=run('Array.from({length:81},(_,i)=>i).find(i=>!Fortify.placeError(world,Fortify.get(s),i,"wall",p))');
 el['fortCell'+cell].onclick();el.fortBuild.onclick();a.equal(b.load(db).metal,45);
 el.raidStart.onclick();a.ok(run('Fortify.active(world)&&s.fortify.active'));a.equal(run('engine.id'),'game');
 run('enterBunker();openLab();openAtlas();secure();upgrade()');a.equal(run('engine.id'),'game');a.equal(run('s.level'),1);a.equal(run('s.runs'),2);
 run('for(let i=0;i<60*90&&Fortify.active(world);i++)simulate(1/60)');
 const final=b.load(db);a.ok(final.fortify.core<100||final.fortify.losses===1);a.equal(final.fortify.active,false);
});
test('013 prepared defender can win both waves with actual limited ammunition and combat simulation',()=>{
 const {run}=game();const outcome=run(`
  s={...s,runs:5,level:3,metal:80,shelter:{...Shelter.fresh(),rooms:[{type:'generator',level:2},{type:'workshop',level:1},null,null,null,null]},progress:{...Progress.fresh(),tech:['salvage','weaponry','carbine','ammo'].filter(id=>Progress.tech.some(n=>n.id===id)),owned:['pistol','carbine'],equip:'carbine',stock:{fiber:10,parts:20,data:5}}};commit(s);reset();
  // Place defence at accessible near-core points rather than at the map's outer edge.
  const candidates=Array.from({length:81},(_,i)=>i).sort((a,b)=>BZ.dist(Fortify.pos(a),BZ.home)-BZ.dist(Fortify.pos(b),BZ.home));
  for(const type of ['trap','trap','trap','wall','wall','lamp']){
   const cell=candidates.find(i=>!Fortify.placeError(world,Fortify.get(s),i,type,p));
   const r=Fortify.change(s,world,p,'build',cell,type);if(r.next){commit(r.next);Fortify.sync(world,s)}
  }
  const start=Fortify.start(s,world,p);commit(start.next);Fortify.begin(world,s);
  keys.Space=true;
  for(let i=0;i<60*150&&Fortify.active(world);i++){
   if(gun.ammo===0&&gun.reserve===0&&!gun.reload&&gun.id!=='pistol'){switchGun();keys.Space=true}
   simulate(1/60);
  }
  ({wins:Fortify.get(s).wins,losses:Fortify.get(s).losses,core:Fortify.get(s).core,hp:p.hp,ammo:gun.ammo,reserve:gun.reserve})
 `);console.log('prepared raid outcome',outcome);a.equal(outcome.wins,1);a.ok(outcome.core>0)
});
test('013 weight, injury and hit stagger have physical effects on real movement',()=>{
 const travel=(kind)=>{const {run}=game();return run(`p.x=18;p.y=18;world.walls=[];world.enemies=[];joy=[1,0];${kind==='hurt'?'p.hp=20;':kind==='weight'?'loot.metal=30;':kind==='stagger'?'p.stagger=.4;':''}const original={x:p.x,y:p.y};for(let i=0;i<24;i++)simulate(1/60);BZ.dist(original,p)`)};
 const normal=travel('normal');a.ok(travel('hurt')<normal*.85);a.ok(travel('weight')<normal);a.ok(travel('stagger')<normal*.65)
});
test('013 camera has smoothed movement lead and resets on a new expedition',()=>{
 const translations=[],gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,translate:(x,y)=>translations.push([x,y])},{get:(o,k)=>o[k]??(()=>{})});
 const scene=vm.runInNewContext(read('engine.js')+';'+read('supply.js')+';'+read('render.js')+';engine.viewport(896,414,1);drawScene',{innerWidth:896,innerHeight:414,devicePixelRatio:1,BZ:b,document:{querySelector:()=>({getContext:()=>ctx})}});
 const world=b.world(47),p={x:8,y:8,vx:3,vy:0};scene({world,p,level:1,dir:0,t:0});const initial=translations[0][0];
 translations.length=0;scene({world,p,level:1,dir:0,t:.05});const lead=translations[0][0];a.ok(lead<initial&&lead>initial-35);
 translations.length=0;scene({world,p:{...p,vx:0},level:1,dir:0,t:.1});a.equal(translations[0][0],initial);
});
test('013 incoming raid cannot be skipped by securing, and warning survives reload',()=>{
 const {run,db}=game();run('s={...s,runs:2,metal:20};commit(s);reset();world.fort.warning=1;simulate(.5)');a.equal(b.load(db).fortify.warning,1);
 run('reset();world.fort.warning=.01;simulate(.02)');a.ok(run('Fortify.active(world)&&s.fortify.active'));a.equal(b.load(db).fortify.nextRun,4);
 run('loot.metal=3;secure()');a.equal(run('loot.metal'),3);a.equal(run('s.runs'),2)
});

test('014 all three regions have 60–80% fewer physical obstacles and broad connected paths',()=>{
 const landscape=require('./landscape');
 for(const id of prog.rids){
  const w=regions.create(47,id),l=w.landscape;
  a.ok(l.retained/l.original>=.20&&l.retained/l.original<=.40,id);
  a.ok(w.walls.some(q=>q.kind==='bunker'));
  for(const o of w.walls)if(o.kind!=='bunker')a.ok(landscape.distanceToRoute(o,l.route)>=l.width+o.r,id);
  for(let i=1;i<l.route.length;i++)a.ok(b.clear(l.route[i-1],l.route[i],w.walls,.6),id);
  for(let i=0;i<10;i++)a.deepEqual(regions.create(48+i,id).walls,w.walls)
 }
});
test('014 fixed resource, chest and mission positions remain identical to verified 013 coordinates',()=>{
 const hash=require('node:crypto'),expected={
  north:'8d8f9c8c43de482692b2a75dbd83b396eaf0642aad9c5ec8f8b894df04cf3724',
  ash:'3f60381e1b64e499536498a5ed18e1bc5d63063701afd5be88da2b1928047142',
  rift:'982e9b2e362167897117a6c33c1d075a2b22cbf8399b678af277f3c3fbd16740'};
 for(const id of prog.rids){
  const w=regions.create(47,id),simple=arr=>arr.map(q=>[q.x,q.y,q.type||q.nodeType||q.variant||'',q.tier??null]);
  const data=JSON.stringify([simple(w.items),simple(w.nodes),simple(w.contract.steps),simple(w.enemies)]);
  a.equal(hash.createHash('sha256').update(data).digest('hex'),expected[id]);
 }
});
test('014 old depletion keys, banked fortifications and progress survive the landscape update',()=>{
 const before=hardWorld(zero),chest=before.items.find(q=>q.hardKey);
 hardship.mark(before,chest);const saved=hardship.secure({...fortSave(),metal:80,runs:1},before);
 const w=hardWorld(saved);a.ok(!w.items.some(q=>q.hardKey===chest.hardKey));a.equal(saved.metal,80);
 const buildWorld=fortWorld(saved),cell=freeCell(buildWorld,saved),next=fort.change(saved,buildWorld,b.home,'build',cell,'wall').next;
 a.ok(next);a.ok(!b.free(fort.pos(cell),fortWorld(next).walls));a.equal(next.runs,1)
});
test('014 rendered terrain atlas is available in the correct size and readable for all three regions',()=>{
 const buf=fs.readFileSync(__dirname+'/terrain.webp');a.equal(buf.toString('ascii',0,4),'RIFF');a.equal(buf.toString('ascii',8,12),'WEBP');
 // Real asset is stored as a 1536×512 atlas (3 x 512 px).
 a.ok(buf.length>10000&&buf.length<500000);
 const ctxCalls=[],gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,drawImage(img,...args){if(img.url==='./terrain.webp')ctxCalls.push(args)}},{get:(o,k)=>o[k]??(()=>{})});
 class Image{set src(v){this.url=v;this.onload()}}
 const scene=vm.runInNewContext(read('engine.js')+';'+read('supply.js')+';'+read('render.js')+';engine.viewport(896,414,1);engine.load(["terrain"]);drawScene',{innerWidth:896,innerHeight:414,devicePixelRatio:1,BZ:b,Progress:prog,Regions:regions,Image,document:{querySelector:()=>({getContext:()=>ctx})}});
 for(const [i,id] of prog.rids.entries()){
  ctxCalls.length=0;const w=regions.create(47,id);scene({world:w,p:{...b.home},level:1,t:0,dir:0});
  a.ok(ctxCalls.length>0&&ctxCalls.every(q=>q[0]===i*512&&q[2]===512&&q[3]===512),id);
 }
});

const inv=require('./inventory');
test('015 optional equipment block preserves original schema and resources; malformed block ignored',()=>{
 const s={...zero,metal:19,food:6,level:3,runs:2};a.ok(inv.valid(inv.get(s)));a.equal(inv.capacity(s).kg,45);a.deepEqual(inv.get({...s,equipment:{version:1,owned:{plate:-1},equipped:{}}}),inv.fresh());
 a.deepEqual(inv.get({...s,equipment:{...inv.fresh(),equipped:{...inv.fresh().equipped,unknown:'broken'}}}),inv.fresh());
 const db=storage();b.save(db,s);a.deepEqual(b.load(db),s)
});
test('015 crafting, equipping and repairing are atomic; heavy items require technology and power',()=>{
 let s=rich();a.ok(inv.change(s,'craft','plate').error);
 let r=inv.change(s,'craft','jacket');a.ok(r.next);a.equal(r.next.metal,s.metal-5);a.equal(prog.get(r.next).stock.fiber,prog.get(s).stock.fiber-4);
 s=r.next;a.ok(inv.change(s,'craft','jacket').error);s=inv.change(s,'equip','jacket').next;
 a.equal(inv.stats(inv.get(s)).protection,.23);a.equal(inv.capacity(s).kg,43);
 s={...s,equipment:{...s.equipment,owned:{jacket:40}}};r=inv.change(s,'repair','jacket');a.equal(r.next.equipment.owned.jacket,85);a.equal(r.next.metal,s.metal-2);
 a.equal(inv.change(r.next,'equip','jacket').next.equipment.equipped.armor,null)
});
test('015 gear is persistent, armor has finite condition and does not absorb when broken',()=>{
 let s=inv.change(rich(),'craft','jacket').next;s=inv.change(s,'equip','jacket').next;
 const p={hp:100,kit:inv.clone(inv.get(s))},bag={shield:12};const damage=inv.damage(p,bag,40);
 a.deepEqual(damage,{hurt:22,armor:6,shield:12});a.equal(p.hp,78);a.equal(p.kit.owned.jacket,91);a.ok(p.kitDirty);
 p.kit.owned.jacket=1;inv.damage(p,bag,40);a.equal(p.kit.owned.jacket,0);const hp=p.hp;inv.damage(p,bag,10);a.equal(p.hp,hp-10)
});
test('015 actual loot screen supports partial quantities and one-time extra, then secures remaining resources',()=>{
 const {run,el,db}=game();
 run('Object.assign(p,{x:10.7,y:7.1});interact()');a.equal(run('engine.id'),'loot');
 const m=run('opened.metal'),food=run('opened.food');a.ok(m>0&&food>0);
 for(let i=0;i<m;i++)el.findMinus0.onclick();el.takeOnly.onclick();
 a.equal(run('loot.food'),food);a.equal(run('loot.metal'),0);a.equal(run('world.items.find(q=>q.x===10.7).metal'),m);
 run('interact()');el.scrap.onclick();a.ok(run('loot.metal>=1'));a.ok(!run('world.items.some(q=>q.x===10.7&&q.y===7.1)'));
 run('Object.assign(p,BZ.home);secure()');a.ok(b.load(db).metal>=m);a.equal(b.load(db).runs,1)
});
test('015 full bag rejects extra and standard resource pickup without consuming world supply',()=>{
 const {run,el}=game();run('loot.metal=45;Object.assign(p,{x:10.7,y:7.1});interact()');
 a.equal(run('lootSelection.metal'),0);a.equal(el.scrap.disabled,true);a.equal(el.takeOnly.disabled,true);
 run('finish("scrap")');a.equal(run('engine.id'),'loot');a.ok(run('world.items.some(q=>q.x===10.7)'));
 el.dismiss.onclick();el.bagOpen.onclick();a.equal(run('engine.id'),'inventory');el.bagDrop0.onclick();a.equal(run('loot.metal'),45);el.bagDrop0.onclick();a.equal(run('loot.metal'),37);el.inventoryClose.onclick();
 a.equal(run('engine.id'),'game')
});
test('015 capacity rules block oversized gather and preserve resources',()=>{
 const w=hardWorld(),q=w.nodes.find(q=>q.nodeType==='fiber'),bag={metal:45,food:0,fiber:0};w.inventory={kg:45,slots:12};
 a.ok(regions.begin(w,q,q,bag,prog.fresh()).started);
 a.match(regions.advance(w,q,bag,10,{}).message,/Rucksack voll/);a.equal(q.gathered,false);a.equal(bag.fiber,0);
 bag.metal=0;a.ok(regions.begin(w,q,q,bag,prog.fresh()).started);a.ok(regions.advance(w,q,bag,10,{}).complete);a.equal(bag.fiber,q.amount);
 a.equal(inv.usedSlots({metal:9,food:6}),4);a.equal(inv.fits({metal:9,food:6},{kg:45,slots:3}),false)
});
test('015 actual lab craft/equip persists armor wear, moves reserve capacity and rejects remote changes',()=>{
 const {run,el,db}=game();run('s={...s,metal:40,progress:{...Progress.fresh(),stock:{fiber:20,parts:10,data:0}}};commit(s);reset();openLab();setLab("kit")');
 el.kitAction0.onclick();el.kitAction0.onclick();a.equal(run('p.kit.equipped.armor'),'jacket');
 el.kitAction2.onclick();el.kitAction2.onclick();a.equal(run('p.kit.equipped.pack'),'pack');a.equal(run('world.inventory.slots'),16);
 el.labClose.onclick();run('p.x=13;Inventory.damage(p,loot,40);wearSave()');a.ok(b.load(db).equipment.owned.jacket<100);const condition=b.load(db).equipment.owned.jacket;
 run('gearAction("repair","jacket")');a.equal(b.load(db).equipment.owned.jacket,condition);
 run('reset()');a.equal(run('p.kit.owned.jacket'),condition);a.equal(run('p.kit.equipped.pack'),'pack')
});
test('015 weapon attachments affect actual reload and projectile spread without generating ammo',()=>{
 const {run}=game();
 a.ok(run('(()=>{const a=Combat.make(),b=Combat.make();a.ammo=b.ammo=3;b.mods={reload:.8,spread:.72};Combat.reload(a);Combat.reload(b);return b.reload<a.reload&&b.reserve===a.reserve&&b.ammo===a.ammo})()'));
 a.ok(run('(()=>{p.x=14;world.walls=[];world.enemies=[];p.vx=3;const a=Combat.make(),b=Combat.make();a.bloom=b.bloom=.15;b.mods={spread:.72};Combat.shoot(a,p,world,loot,{x:1,y:0});Combat.shoot(b,p,world,loot,{x:1,y:0});const target=Combat.aim(p,world,{x:1,y:0},a);return Math.hypot(b.bullets[0].dx-target.x,b.bullets[0].dy-target.y)<Math.hypot(a.bullets[0].dx-target.x,a.bullets[0].dy-target.y)})()'))
});

test('015 contract reward overflow leaves costs, completion and reward untouched',()=>{
 const w=hardWorld(zero,'ash'),c=w.contract;c.index=c.steps.length-1;const q=c.steps[c.index],bag={metal:42,parts:2};q.cost={parts:1};
 w.inventory={kg:45,slots:12};a.ok(regions.begin(w,q,q,bag,prog.fresh()).started);
 a.match(regions.advance(w,q,bag,10,{}).message,/Rucksack voll/);a.equal(c.done,false);a.equal(q.done,false);a.equal(bag.parts,2);
 bag.metal=0;a.ok(regions.begin(w,q,q,bag,prog.fresh()).started);a.ok(regions.advance(w,q,bag,10,{}).complete);a.equal(c.done,true);a.equal(bag.parts,6)
});
test('015 trade rejects overflow atomically with no reputation or lost supplies',()=>{
 const w=livingWorld(),q=w.life.npcs.find(q=>q.role==='trader'&&q.faction==='wardens'),o=living.offers(w,zero,q)[0],bag={metal:43,food:3,parts:0,data:0};
 w.inventory={kg:45,slots:12};a.match(living.act(w,q,zero,bag,q,o.key).error,/Rucksack voll/);a.equal(bag.food,3);a.equal(w.life.trades,0);
 bag.metal=0;a.ok(living.act(w,q,zero,bag,q,o.key).notice);a.equal(bag.food,0);a.equal(bag.parts,2);a.equal(w.life.trades,1)
});
test('015 optional gear artwork atlas reads as five 256px cells',()=>{
 const buf=fs.readFileSync(__dirname+'/equipment.webp');a.equal(buf.toString('ascii',8,16),'WEBPVP8X');a.equal(buf.readUIntLE(24,3)+1,1280);a.equal(buf.readUIntLE(27,3)+1,256)
});

function crossfire(){
 const {run}=game();
 run(`world.walls=[];p.x=18;p.y=15;loot.shield=0;world.hard.risk=1;
 world.enemies=[{x:22,y:15,hp:6,max:6,variant:'shooter'}];const marksman=world.enemies[0];
 Hardship.decorate(world,marksman,0);const tickShots=dt=>Combat.enemies(gun,p,world,loot,dt,()=>{});
 tickShots(.01)`);
 return run
}
test('016 shot travels, survives shooter death and weapon swap, hits once',()=>{
 const run=crossfire();run('tickShots(.73);marksman.hp=0;gun=Combat.make();tickShots(.1);engine.viewport(896,414,2);renderGame()');
 a.equal(run('world.incoming.length'),1);a.equal(run('p.hp'),100);
 run('tickShots(.3);tickShots(.4)');a.equal(run('p.hp'),76);a.equal(run('world.incoming.length'),0)
});
test('016 dodge after release and shot expiry',()=>{
 const run=crossfire();run('tickShots(.73);p.y+=.6;tickShots(.7)');a.equal(run('p.hp'),100);a.equal(run('world.incoming.length'),0)
});
test('016 intervening cover stops shot even on long frame',()=>{
 const run=crossfire();run('tickShots(.73);world.walls.push({x:20,y:15,r:.18});tickShots(.5)');
 a.equal(run('p.hp'),100);a.equal(run('gun.impacts.length'),1);a.equal(run('world.incoming.length'),0)
});
test('016 a damaging hit interrupts ranged windup and forces recovery',()=>{
 const run=crossfire();run('Combat.shoot(gun,p,world,loot,null);Combat.step(gun,p,world,.25,()=>{});tickShots(.1)');
 a.equal(run('marksman.aimAt'),null);a.ok(run('marksman.cool>0'));a.equal(run('world.incoming.length'),0)
});

test('017 take all carries an actual extra without applying it, and can use it from the bag',()=>{
 const {run,el}=game();run('Object.assign(p,{x:10.7,y:7.1});interact()');a.equal(run('engine.id'),'loot');
 const key=run('Inventory.extraKey[opened.mod]'),before=run('loot.shield+loot.speed+loot.ammo+p.hp');
 a.equal(el.takeAll.disabled,false);el.takeAll.onclick();a.equal(run('loot.'+key),1);a.equal(run('loot.shield+loot.speed+loot.ammo+p.hp'),before);
 if(key==='extraKit')run('p.hp=50');
 el.bagOpen.onclick();el['bagUse'+inv.resources.indexOf(key)].onclick();a.equal(run('loot.'+key),0)
});
test('017 select a whole stack, leave the rest, and keep the extra in the chest',()=>{
 const {run,el}=game();run('Object.assign(p,{x:10.7,y:7.1});interact()');const m=run('opened.metal');
 el.findItem0.onclick();a.equal(run('lootSelection.metal'),0);el.findItem0.onclick();a.equal(run('lootSelection.metal'),m);
 el.findItem0.onclick();el.takeOnly.onclick();a.equal(run('loot.metal'),0);a.equal(run('world.items.find(q=>q.x===10.7).modUsed'),undefined)
});
test('017 new optional salvage stash saves and restores, invalid or overflowing transactions reject',()=>{
 const start={...zero,metal:10};a.deepEqual(inv.stash(start),{extraShield:0,extraSpeed:0,extraAmmo:0,extraKit:0});
 const next=inv.deposit(start,{extraShield:3});a.equal(inv.stash(next).extraShield,3);a.equal(start.salvage,undefined);
 const db=storage();b.save(db,next);a.equal(inv.stash(b.load(db)).extraShield,3);
 a.ok(inv.recycle(next,'extraShield',4).error);a.ok(inv.recycle(next,'extraShield',-1).error);
 a.ok(inv.recycle({...next,metal:max},'extraShield',1).error);a.ok(inv.trade(next,'extraAmmo',max,'buy').error);
 a.equal(inv.stash(next).extraShield,3);
 const result=inv.recycle(next,'extraShield',2);a.equal(result.next.metal,14);a.equal(inv.stash(result.next).extraShield,1)
});
test('017 extra consumes slots and weight; full bag refuses carry without claiming chest',()=>{
 const {run,el}=game();run('loot.metal=45;Object.assign(p,{x:10.7,y:7.1});interact()');
 a.equal(el.takeAll.disabled,true);a.equal(el.scrap.disabled,true);run('finish("carry")');a.equal(run('engine.id'),'loot');a.equal(run('opened.modUsed'),undefined);
 a.equal(inv.usedSlots({extraAmmo:4}),2);a.ok(!inv.fits({metal:45,extraAmmo:1},{kg:45,slots:12}))
});
test('017 secure extras alone, walkable physical recycler and confirmed bulk recycle persists',()=>{
 const {run,el,db}=game();
 run('loot.extraShield=3;secure();enterBunker();Object.assign(inside.player,{x:Shelter.recycler.x,y:Shelter.recycler.y-1.2});useInterior()');
 a.equal(run('engine.id'),'salvage');a.equal(inv.stash(b.load(db)).extraShield,3);
 const metal=b.load(db).metal;el.tradeAll4.onclick();a.equal(b.load(db).metal,metal);
 el.tradeAll4.onclick();a.equal(b.load(db).metal,metal+6);a.equal(inv.stash(b.load(db)).extraShield,0);
 el.salvageClose.onclick();a.equal(run('engine.id'),'bunker');run('salvageAction(4,"sell")');a.equal(b.load(db).metal,metal+6)
});
test('017 Mara trade uses saved stock, has a spread, and lets you pack purchased goods',()=>{
 const {run,el,db}=game();run('commit({...s,metal:12});enterBunker();Object.assign(inside.player,{x:inside.npcs[0].x,y:inside.npcs[0].y});useInterior()');a.equal(run('engine.id'),'bunkerPanel');a.equal(el.marketOpen.hidden,false);
 el.marketOpen.onclick();a.equal(run('engine.id'),'salvage');el.tradeBuy4.onclick();a.equal(b.load(db).metal,7);a.equal(inv.stash(b.load(db)).extraShield,1);
 el.tradeSell4.onclick();a.equal(b.load(db).metal,9);a.equal(inv.stash(b.load(db)).extraShield,0);
 el.tradeBuy4.onclick();el.tradePack4.onclick();a.equal(inv.stash(b.load(db)).extraShield,0);a.equal(run('loot.extraShield'),1)
});
test('017 owned gear can be equipped from inventory at bunker and not remotely',()=>{
 const {run,el,db}=game();run('commit(Inventory.change({...s,metal:20,progress:{...Progress.fresh(),stock:{fiber:10,parts:0,data:0}}},"craft","jacket").next);reset();openInventory()');
 el.bagGear0.onclick();a.equal(b.load(db).equipment.equipped.armor,'jacket');
 el.inventoryClose.onclick();run('p.x=14;openInventory()');a.equal(el.bagGear0.disabled,true);el.bagGear0.onclick();a.equal(b.load(db).equipment.equipped.armor,'jacket')
});
test('017 every item image and machine is bundled and displayed in HTML or canvas',()=>{
 for(const id of [...inv.resources,'recycler']){
  const path='items/'+id+'.webp',buf=fs.readFileSync(__dirname+'/'+path);a.equal(buf.toString('ascii',8,12),'WEBP');a.ok(read('sw.js').includes(path));
  a.ok(id==='recycler'?read('shelter-render.js').includes('items/recycler'):read('index.html').includes(path))
 }
});
test('017 returning merchant goods cannot create a new expedition or free production',()=>{
 const {run,el,db}=game();run('commit({...s,metal:12});enterBunker();Object.assign(inside.player,{x:inside.npcs[0].x,y:inside.npcs[0].y});useInterior()');
 el.marketOpen.onclick();el.tradeBuy4.onclick();el.tradePack4.onclick();const before=b.load(db);
 el.salvageClose.onclick();run('leaveBunker();secure()');const after=b.load(db);
 a.equal(after.runs,before.runs);a.equal(after.metal,before.metal);a.equal(inv.stash(after).extraShield,1);a.equal(run('loot.extraShield'),0)
});
