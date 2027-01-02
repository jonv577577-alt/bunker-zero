'use strict';
const Combat=(()=>{
 const capacity=12;
 const profile=g=>Progress.weapons[g?.id]||Progress.weapons.pistol;
 const make=(id='pistol',bonus=false)=>{
  const w=Progress.weapons[id]||Progress.weapons.pistol;
  return {id:Progress.weapons[id]?id:'pistol',bullets:[],impacts:[],ammo:w.mag,reserve:w.reserve===null?null:Math.floor(w.reserve*(bonus?1.5:1)),delay:0,reload:0,kick:0,hit:0,kill:0,threat:0,trail:0,aim:null,bloom:0,shots:0}
 };
 function aim(p,w,stick,g){
  const range=profile(g).range,enemies=w.fort?.raid?w.enemies.filter(e=>e.raid):w.enemies;
  if(!stick){
   const e=BZ.target(p,enemies,w.walls,g?Math.max(3,range-.5):6);
   if(!e)return null;
   const d=BZ.dist(p,e)||1;
   return {x:(e.x-p.x)/d,y:(e.y-p.y)/d,enemy:e}
  }
  let x=stick.x+2*stick.y,y=2*stick.y-stick.x,r=Math.hypot(x,y)||1;
  x/=r;y/=r;
  let best=null,score=w.hard?.991:.98;
  for(const e of enemies){
   const d=BZ.dist(p,e);
   if(e.hp<=0||d>range||d<.01)continue;
   const a=((e.x-p.x)*x+(e.y-p.y)*y)/d;
   if(a>score&&BZ.clear(p,e,w.walls)){best=e;score=a}
  }
  if(best){r=BZ.dist(p,best);x=(best.x-p.x)/r;y=(best.y-p.y)/r}
  return {x,y,enemy:best}
 }
 function reload(g){
  const w=profile(g);
  if(g.ammo>=w.mag||g.reload>0||g.reserve===0)return false;
  g.reload=w.reload*(g.mods?.reload||1);return true
 }
 function shoot(g,p,w,loot,stick){
  if(g.reload>0||g.delay>0||!g.ammo||w.hard&&BZ.atHome(p)&&!w.fort?.raid)return null;
  const a=aim(p,w,stick,g);
  if(!a)return null;
  const spec=profile(g);
  // Fictional arcade weapon profiles make range, cadence and ammo distinct.
  g.delay=spec.delay*(loot.speed>0?.70:1);g.kick=1;g.ammo--;
  const moving=Math.min(1,Math.hypot(p.vx||0,p.vy||0)/4),error=w.hard?(g.bloom||0)+moving*.10:0;
  const drift=Math.sin((++g.shots)*2.399)*error*(g.mods?.spread||1);
  if(w.hard){g.bloom=Math.min(.19,(g.bloom||0)+(g.id==='carbine'?.068:g.id==='pistol'?.043:g.id==='spread'?.035:.025));Hardship.noise(w,p,g.id==='spread'?10:g.id==='needle'?9:8)}

  for(let i=0;i<spec.pellets;i++){
   const off=drift+(spec.pellets===1?0:(i/(spec.pellets-1)-.5)*(spec.spread||0)*2);
   g.bullets.push({x:p.x,y:p.y,dx:a.x*Math.cos(off)-a.y*Math.sin(off),dy:a.x*Math.sin(off)+a.y*Math.cos(off),distance:0,power:spec.damage*(loot.ammo>0?2:1),range:spec.range,velocity:spec.velocity,pierce:spec.pierce||0,hit:[],color:spec.color})
  }
  loot.ammo=Math.max(0,loot.ammo-1);loot.speed=Math.max(0,loot.speed-1);
  if(!g.ammo)reload(g);
  g.threat=3.6;
  return a
 }
 function step(g,p,w,dt,sound){
  for(const k of ['delay','hit','kill','threat'])g[k]=Math.max(0,g[k]-dt);
  g.kick*=Math.exp(-dt*23);g.bloom=Math.max(0,(g.bloom||0)-dt*.22);
  if(g.reload>0){
   g.reload=Math.max(0,g.reload-dt);
   if(!g.reload){
    const missing=profile(g).mag-g.ammo,added=g.reserve===null?missing:Math.min(g.reserve,missing);
    g.ammo+=added;if(g.reserve!==null)g.reserve-=added;sound('ready')
   }
  }
  for(const q of g.impacts)q.age+=dt;
  g.impacts=g.impacts.filter(q=>q.age<.44);
  for(let i=g.bullets.length-1;i>=0;i--){
   const b=g.bullets[i],vel=b.velocity||28,steps=Math.max(1,Math.ceil(vel*dt/.117)),stride=vel*dt/steps;
   for(let j=0;j<steps;j++){
    b.x+=b.dx*stride;b.y+=b.dy*stride;b.distance+=stride;
    const blocked=!BZ.free(b,w.walls,.015);
    const foe=!blocked&&w.enemies.find(e=>e.hp>0&&(!w.fort?.raid||e.raid)&&!(b.hit||[]).includes(e)&&BZ.dist(e,b)<.325&&BZ.clear(b,e,w.walls));
    if(!blocked&&!foe&&b.distance<(b.range||7.4))continue;
    let damage=0;
    if(foe){
     damage=w.hard?Hardship.hitPower(foe,b):b.power;foe.hp=Math.max(0,foe.hp-damage);foe.flash=.18;
     if(damage&&w.hard){foe.stagger=Math.max(foe.stagger||0,Math.min(.25,.065*damage));foe.recoil={x:b.dx,y:b.dy};BZ.move(foe,b.dx*Math.min(.19,damage*.068),b.dy*Math.min(.19,damage*.068),w.walls)}
     if(damage&&foe.tactics&&foe.variant==='shooter'&&foe.aimAt&&foe.wind>0){
      foe.aimAt=null;foe.wind=0;foe.cool=.62;foe.tactics.side*=-1
     }
     g.hit=.157;
     if(!foe.hp){Supply.drop(w,foe);g.kill=.25;sound('kill')}else sound(damage?'hit':'wall')
    }else if(blocked)sound('wall');
    if(foe||blocked)g.impacts.push({x:b.x,y:b.y,age:0,damage:foe?damage:0,kill:foe&&foe.hp===0});
    if(foe&&b.pierce>0&&b.distance<(b.range||7.4)){b.pierce--;b.hit.push(foe);continue}
    g.bullets.splice(i,1);break
   }
  }
 }
 // Hostile shots remain in the world across weapon changes and shooter deaths.
 function incoming(g,p,w,loot,dt,sound){
  const shots=w.incoming??=[];
  if(w.fort?.raid||BZ.atHome(p)){shots.length=0;return false}
  let hurt=false;
  for(let i=shots.length-1;i>=0;i--){
   const b=shots[i],travel=Math.min(8-b.distance,dt*13),steps=Math.max(1,Math.ceil(travel/.08));
   for(let j=0;j<steps;j++){
    b.x+=b.dx*travel/steps;b.y+=b.dy*travel/steps;b.distance+=travel/steps;
    if(!BZ.free(b,w.walls,.025)){
     g.impacts.push({x:b.x,y:b.y,age:0,damage:0,kill:false});sound('wall')
    }else if(BZ.dist(b,p)<.34&&BZ.clear(b,p,w.walls)){
     if(Inventory.damage(p,loot,b.power).hurt>0)p.stagger=.24;
     hurt=true;sound('hurt')
    }else if(b.distance<7.99999)continue;
    shots.splice(i,1);break
   }
  }
  return hurt
 }
 function enemies(g,p,w,loot,dt,sound){
  let hurt=incoming(g,p,w,loot,dt,sound);
  const safe=BZ.atHome(p),sight=typeof Living!=='undefined'?Living.conditions(w.life).enemySight:10;
  for(const e of w.enemies){
   if(e.hp<=0||e.raid||w.fort?.raid)continue;
   e.stagger=Math.max(0,(e.stagger||0)-dt);
   e.flash=Math.max(0,(e.flash||0)-dt);
   if(safe){e.wind=0;e.aimAt=null;if(w.hard&&e.tactics)Hardship.retreat(w,e,dt);continue}
   const d=BZ.dist(p,e),hard=!!(w.hard&&e.tactics),heavy=e.variant==='guard'||!hard&&e.max>=5,ranged=e.variant==='shooter',runner=e.variant==='runner';
   if(d<5.25&&BZ.clear(e,p,w.walls))g.threat=Math.max(g.threat,2.6);
   if(d>(hard&&e.tactics.alert>0?15:sight)&&!e.wind)continue;
   e.cool=Math.max(0,(e.cool||0)-dt);
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);
    if(!e.wind){
     e.cool=hard?(ranged?1.05:heavy?.75:runner?.40:.49):(ranged?1.45:heavy?.79:.52);
     if(ranged&&hard&&e.aimAt){
      const r=BZ.dist(e,e.aimAt);
      if(r>.001)w.incoming.push({x:e.x,y:e.y,dx:(e.aimAt.x-e.x)/r,dy:(e.aimAt.y-e.y)/r,distance:0,power:24+(w.hard.risk-1)*3,color:'#ff5836'});
      e.aimAt=null;continue
     }
     const canHit=ranged?e.aimAt&&BZ.dist(p,e.aimAt)<(hard?1.08:.94)&&BZ.clear(e,p,w.walls):d<(hard?1.30:1.12)&&BZ.clear(p,e,w.walls);
     e.aimAt=null;
     if(canHit){
      const damage=hard?(ranged?24:runner?17:heavy?33:20)+(w.hard.risk-1)*3:ranged?17:runner?10:heavy?25:14;
      const result=Inventory.damage(p,loot,damage);if(result.hurt>0)p.stagger=.24;hurt=true;sound('hurt')
     }
    }
   }else if(e.stagger>0){continue
   }else if(!e.cool&&(ranged?d<(hard?6:5.1):d<(hard?1.12:.99))&&BZ.clear(p,e,w.walls)){
    e.wind=hard?(ranged?.72:heavy?.50:runner?.27:.32):(ranged?.85:heavy?.55:.34);if(ranged)e.aimAt={x:p.x,y:p.y};sound('warn')
   }else if(hard){Hardship.chase(w,e,p,dt,sight)}else if(!ranged||d>4.1)BZ.pursue(e,p,w.walls,dt*(e.variant==='runner'?2.15:heavy?1.06:1.57))
  }
  return hurt
 }
 return {make,aim,reload,shoot,step,enemies,capacity,profile}
})();
