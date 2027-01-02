'use strict';
const Combat=(()=>{
 const capacity=12;
 const profile=g=>Progress.weapons[g?.id]||Progress.weapons.pistol;
 const make=(id='pistol',bonus=false)=>{
  const w=Progress.weapons[id]||Progress.weapons.pistol;
  return {id:Progress.weapons[id]?id:'pistol',bullets:[],impacts:[],ammo:w.mag,reserve:w.reserve===null?null:Math.floor(w.reserve*(bonus?1.5:1)),delay:0,reload:0,kick:0,hit:0,kill:0,threat:0,trail:0,aim:null}
 };
 function aim(p,w,stick,g){
  const range=profile(g).range;
  if(!stick){
   const e=BZ.target(p,w.enemies,w.walls,g?Math.max(3,range-.5):6);
   if(!e)return null;
   const d=BZ.dist(p,e)||1;
   return {x:(e.x-p.x)/d,y:(e.y-p.y)/d,enemy:e}
  }
  let x=stick.x+2*stick.y,y=2*stick.y-stick.x,r=Math.hypot(x,y)||1;
  x/=r;y/=r;
  let best=null,score=.98;
  for(const e of w.enemies){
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
  g.reload=w.reload;return true
 }
 function shoot(g,p,w,loot,stick){
  if(g.reload>0||g.delay>0||!g.ammo)return null;
  const a=aim(p,w,stick,g);
  if(!a)return null;
  const spec=profile(g);
  // Fictional arcade weapon profiles make range, cadence and ammo distinct.
  g.delay=spec.delay*(loot.speed>0?.574:1);g.kick=1;g.ammo--;
  for(let i=0;i<spec.pellets;i++){
   const off=spec.pellets===1?0:(i/(spec.pellets-1)-.5)*(spec.spread||0)*2;
   g.bullets.push({x:p.x,y:p.y,dx:a.x*Math.cos(off)-a.y*Math.sin(off),dy:a.x*Math.sin(off)+a.y*Math.cos(off),distance:0,power:spec.damage*(loot.ammo>0?2:1),range:spec.range,velocity:spec.velocity,pierce:spec.pierce||0,hit:[],color:spec.color})
  }
  loot.ammo=Math.max(0,loot.ammo-1);loot.speed=Math.max(0,loot.speed-1);
  if(!g.ammo)reload(g);
  g.threat=3.6;
  return a
 }
 function step(g,p,w,dt,sound){
  for(const k of ['delay','hit','kill','threat'])g[k]=Math.max(0,g[k]-dt);
  g.kick*=Math.exp(-dt*23);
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
    const foe=!blocked&&w.enemies.find(e=>e.hp>0&&!(b.hit||[]).includes(e)&&BZ.dist(e,b)<.325&&BZ.clear(b,e,w.walls));
    if(!blocked&&!foe&&b.distance<(b.range||7.4))continue;
    if(foe){
     foe.hp=Math.max(0,foe.hp-b.power);foe.flash=.13;
     g.hit=.157;
     if(!foe.hp){Supply.drop(w,foe);g.kill=.25;sound('kill')}else sound('hit')
    }else if(blocked)sound('wall');
    if(foe||blocked)g.impacts.push({x:b.x,y:b.y,age:0,damage:foe?b.power:0,kill:foe&&foe.hp===0});
    if(foe&&b.pierce>0&&b.distance<(b.range||7.4)){b.pierce--;b.hit.push(foe);continue}
    g.bullets.splice(i,1);break
   }
  }
 }
 function enemies(g,p,w,loot,dt,sound){
  let hurt=false;
  const safe=BZ.atHome(p);
  for(const e of w.enemies){
   if(e.hp<=0)continue;
   e.flash=Math.max(0,(e.flash||0)-dt);
   if(safe){e.wind=0;e.aimAt=null;continue}
   const d=BZ.dist(p,e),heavy=e.max>=5,ranged=e.variant==='shooter';
   if(d<5.25&&BZ.clear(e,p,w.walls))g.threat=Math.max(g.threat,2.6);
   if(d>10&&!e.wind)continue;
   e.cool=Math.max(0,(e.cool||0)-dt);
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);
    if(!e.wind){
     e.cool=ranged?1.45:heavy?.79:.52;
     const canHit=ranged?e.aimAt&&BZ.dist(p,e.aimAt)<.94&&BZ.clear(e,p,w.walls):d<1.12&&BZ.clear(p,e,w.walls);
     e.aimAt=null;
     if(canHit){
      const damage=ranged?17:e.variant==='runner'?10:heavy?25:14,absorb=Math.min(loot.shield,damage);
      loot.shield-=absorb;p.hp-=damage-absorb;hurt=true;sound('hurt')
     }
    }
   }else if(!e.cool&&(ranged?d<5.1:d<.99)&&BZ.clear(p,e,w.walls)){
    e.wind=ranged?.85:heavy?.55:.34;if(ranged)e.aimAt={x:p.x,y:p.y};sound('warn')
   }else if(!ranged||d>4.1)BZ.pursue(e,p,w.walls,dt*(e.variant==='runner'?2.15:heavy?1.06:1.57))
  }
  return hurt
 }
 return {make,aim,reload,shoot,step,enemies,capacity,profile}
})();
