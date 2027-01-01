'use strict';
const Combat=(()=>{
 const capacity=12;
 const make=()=>({bullets:[],impacts:[],ammo:capacity,delay:0,reload:0,kick:0,hit:0,kill:0,threat:0,trail:0,aim:null});
 function aim(p,w,stick){
  if(!stick){
   const e=BZ.target(p,w.enemies,w.walls);
   if(!e)return null;
   const d=BZ.dist(p,e)||1;
   return {x:(e.x-p.x)/d,y:(e.y-p.y)/d,enemy:e}
  }
  // Invert the isometric camera so dragging along the screen follows the finger.
  let x=stick.x+2*stick.y,y=2*stick.y-stick.x,r=Math.hypot(x,y)||1;
  x/=r;y/=r;
  let best=null,score=.98;
  for(const e of w.enemies){
   const d=BZ.dist(p,e);
   if(e.hp<=0||d>7||d<.01)continue;
   const a=((e.x-p.x)*x+(e.y-p.y)*y)/d;
   if(a>score&&BZ.clear(p,e,w.walls)){best=e;score=a}
  }
  if(best){r=BZ.dist(p,best);x=(best.x-p.x)/r;y=(best.y-p.y)/r}
  return {x,y,enemy:best}
 }
 function reload(g){
  if(g.ammo>=capacity||g.reload>0)return false;
  g.reload=1.18;return true
 }
 function shoot(g,p,w,loot,stick){
  if(g.reload>0||g.delay>0||!g.ammo)return null;
  const a=aim(p,w,stick);
  if(!a)return null;
  g.delay=loot.speed>0?.105:.183;g.kick=1;g.ammo--;
  g.bullets.push({x:p.x,y:p.y,dx:a.x,dy:a.y,distance:0,power:loot.ammo>0?2:1});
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
   if(!g.reload){g.ammo=capacity;sound('ready')}
  }
  for(const q of g.impacts)q.age+=dt;
  g.impacts=g.impacts.filter(q=>q.age<.44);
  for(let i=g.bullets.length-1;i>=0;i--){
   const b=g.bullets[i],steps=Math.max(1,Math.ceil(28*dt/.117)),stride=28*dt/steps;
   for(let j=0;j<steps;j++){
    b.x+=b.dx*stride;b.y+=b.dy*stride;b.distance+=stride;
    const blocked=!BZ.free(b,w.walls,.015);
    const foe=!blocked&&w.enemies.find(e=>e.hp>0&&BZ.dist(e,b)<.325&&BZ.clear(b,e,w.walls));
    if(!blocked&&!foe&&b.distance<7.4)continue;
    if(foe){
     foe.hp=Math.max(0,foe.hp-b.power);foe.flash=.13;
     g.hit=.157;
     if(!foe.hp){Supply.drop(w,foe);g.kill=.25;sound('kill')}else sound('hit')
    }else if(blocked)sound('wall');
    if(foe||blocked)g.impacts.push({x:b.x,y:b.y,age:0,damage:foe?b.power:0,kill:foe&&foe.hp===0});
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
   if(safe){e.wind=0;continue}
   const d=BZ.dist(p,e),heavy=e.max>=5;
   if(d<5.25&&BZ.clear(e,p,w.walls))g.threat=Math.max(g.threat,2.6);
   e.cool=Math.max(0,(e.cool||0)-dt);
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);
    if(!e.wind){
     e.cool=heavy?.79:.52;
     if(d<1.12&&BZ.clear(p,e,w.walls)){
      const damage=heavy?25:14,absorb=Math.min(loot.shield,damage);
      loot.shield-=absorb;p.hp-=damage-absorb;hurt=true;sound('hurt')
     }
    }
   }else if(!e.cool&&d<.99&&BZ.clear(p,e,w.walls)){
    e.wind=heavy?.55:.34;sound('warn')
   }else BZ.pursue(e,p,w.walls,dt*(heavy?1.06:1.57))
  }
  return hurt
 }
 return {make,aim,reload,shoot,step,enemies,capacity}
})();
