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
  let w=b.world(i);a.ok(b.free(b.home,w.walls));a.equal(w.items.length,52);a.equal(w.enemies.length,20);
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
function game(){
 const el={},events={},db=storage();
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient(){return gradient},createRadialGradient(){return gradient}},{get:(obj,k)=>obj[k]??((...args)=>{for(const n of args)if(typeof n==='number')a.ok(Number.isFinite(n))})});
 const win={BZ:b,localStorage:db,innerWidth:896,innerHeight:414,devicePixelRatio:2,navigator:{},requestAnimationFrame(){},addEventListener(k,f){events[k]=f}};
 const doc=win.document={getElementById:k=>el[k],querySelector:()=>({getContext:()=>ctx}),addEventListener:win.addEventListener};
 for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g))el[id]={classList:{add(){},remove(){}},style:{},textContent:'',addEventListener(k,f){this['on'+k]=f},getBoundingClientRect(){return {width:100,height:100,left:0,top:0}},setPointerCapture(){}};
 win.window=win;
 const context=vm.createContext(win),run=code=>vm.runInContext(code,context);
 run(read('render.js'));run(read('game.js'));return {run,el,events,db}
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
test('actual expedition, two pickups, return and save',()=>{
 let {run,db}=game();
 run('for(let q of [...world.items.slice(0,2),BZ.home]){BZ.move(p,q.x-p.x,q.y-p.y,world.walls);tick(.03)}secure()');
 a.equal(b.load(db).metal,4);a.equal(run('loot.metal'),0)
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
test('shot cooldown, kill and drop',()=>{
 let {run}=game();run('world.enemies=[{x:9,y:8,hp:2}];fire();fire()');a.equal(run('world.enemies[0].hp'),1);run('shot=0;fire()');a.equal(run('world.items.length'),53)
});
test('PWA cache under a project subdirectory and simulated network loss',async()=>{
 let events={},cached=new Map(),base='https://example.org/bunker-zero/',resp;
 const key=url=>new URL(url.url||url,base).href;
 const cache={async addAll(files){for(let f of files)cached.set(key(f),read(f==='./'?'index.html':f))},async match(r){return cached.get(key(r))}};
 vm.runInNewContext(read('sw.js'),{URL,Promise,self:{location:new URL(base),addEventListener(k,f){events[k]=f}},caches:{open:async()=>cache},fetch(){throw Error('offline')}});
 events.install({waitUntil:p=>resp=p});await resp;
 for(let path of ['','index.html','game.js','render.js','core.js','manifest.webmanifest','icon-192.png','icon-512.png','scout.webp','raider.webp','station.webp','field.webp','?home']){
  events.fetch({request:{method:'GET',url:base+path,mode:path==='?home'?'navigate':'same-origin'},respondWith:p=>resp=p});
  a.equal(await resp,read(!path||path==='?home'?'index.html':path))
 }
});
test('Blender atlases have the required cell counts and pixel sizes',()=>{
 for(const [file,w,h] of [['scout',1600,1280],['raider',1600,1280],['station',544,544],['field',768,512]]){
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
 const scene=vm.runInNewContext(read('render.js')+';drawScene',{innerWidth:896,innerHeight:414,devicePixelRatio:2,BZ:b,Image,document:{querySelector:()=>({getContext:()=>ctx})}});
 const p={x:8,y:8},world=b.world(47);
 for(let k=0;k<8;k++)scene({world,p,level:1,dir:Math.atan2(.5*Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)),t:k/30});
 a.deepEqual(cells.map(c=>c[1]),[0,1,2,3,4,5,6,7]);a.equal(loaded.length,4);
 p.x+=.15;scene({world,p,level:1,dir:0,t:.3});a.ok(cells.at(-1)[0]>=1&&cells.at(-1)[0]<=8);
 scene({world,p,level:1,dir:0,t:.4,beam:{x:10,y:6}});a.equal(cells.at(-1)[0],9);
});
