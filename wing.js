'use strict';
// All unlocks derive from the bunker level, so existing saves retain their progress.
const Wing=(()=>{
 const names=['','Basis','Sammeldrohne','Feuerschutz','Sanitätsstation','Suchradar','Verstärker','Notrettung'];
 const create=(player,level)=>level>=2?{x:player.x-1.35,y:player.y-1.55,lock:null,cool:.6,shot:null,pick:null,save:true,launch:0}:null;
 function advance(d,level,p,world,dt,t){
  if(!d)return;
  d.launch=Math.min(1,d.launch+dt*1.28);
  d.cool=Math.max(0,d.cool-dt);
  if(d.shot&&d.shot.until<t)d.shot=null;
  if(d.pick&&d.pick.until<t)d.pick=null;
  const safe=BZ.atHome(p)&&!world.fort?.raid;
  let radius=level>=5?3.15:1.97;
  let goal=null;
  if(!safe){
   for(const q of world.items){
    if(q.type==='relay')continue;
    const dist=BZ.dist(p,q);
    if(dist<radius&&BZ.clear(p,q,world.walls)){
     goal=q;radius=dist
    }
   }
  }
  // The rotorcraft flies above the ground. Retrieval and shots require a clear line.
  const dest=goal||{x:p.x-1.04,y:p.y+.45};
  const gain=Math.min(1-Math.exp(-8*dt),dt*8/Math.max(.001,BZ.dist(d,dest)));
  d.x+=(dest.x-d.x)*gain;d.y+=(dest.y-d.y)*gain;
  if(safe||d.launch<1)return;
  if(level>=3&&!d.cool){
   const foe=BZ.target(d,world.enemies.filter(e=>(!world.fort?.raid||e.raid)&&BZ.dist(p,e)<5&&BZ.clear(p,e,world.walls)),world.walls);
   if(foe){
    d.cool=1.2;d.shot={x:foe.x,y:foe.y,until:t+.14};
    foe.hp=Math.max(0,foe.hp-(level>=6?2:1));
    if(!foe.hp)Supply.drop(world,foe)
   }
  }
  if(goal&&BZ.dist(d,goal)<.36){
   // Mark the find. The player decides how to use its contents.
   d.pick={x:goal.x,y:goal.y,until:t+.29};

  }
 }
 return {names,create,advance}
})();
