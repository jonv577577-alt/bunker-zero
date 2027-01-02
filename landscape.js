'use strict';
// 014: keep all legacy resource/contract coordinates, redesign only the cover layout.
(function(root){
 const BZ=root.BZ||require('./core');
 function distanceToSegment(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
 }
 function distanceToRoute(p,route){
  let d=Infinity;for(let i=1;i<route.length;i++)d=Math.min(d,distanceToSegment(p,route[i-1],route[i]));return d
 }
 // A broad main trail links the base, supply mast and every objective.
 // Landmarks on either side survive; preserve actual physics cover instead of hiding obstacles.
 function apply(w){
  const route=[{...BZ.home},{x:15.35,y:6.14},...w.contract.steps.map(({x,y})=>({x,y}))];
  const original=w.walls.length,region=w.region,random=BZ.rng(region==='north'?273:region==='ash'?692:408);
  const kept=[],cells=new Map(),width=region==='ash'?2.1:1.65;
  for(const o of w.walls){
   if(o.kind==='bunker'){kept.push(o);continue}
   if(distanceToRoute(o,route)<width+o.r)continue;
   // Leave the approach to the base mostly open. Outlying low-density groves
   // alternate with exposed ground, giving cover choice and longer sightlines.
   const near=BZ.dist(o,BZ.home)<12;
   const shade=.5+.5*Math.sin(o.x*.23+Math.sin(o.y*.17)*1.8)*Math.cos(o.y*.31);
   const factor=near?.29:.23+shade*.27;
   const keepChance=factor+(o.kind==='ruin'?.10:o.kind==='tank'?.06:0);
   if(random()>keepChance)continue;
   const cell=Math.floor(o.x/6)+','+Math.floor(o.y/6),used=cells.get(cell)||0;
   if(used>=3||kept.some(k=>k.kind!=='bunker'&&BZ.dist(k,o)<2.35))continue;
   cells.set(cell,used+1);kept.push(o)
  }
  kept.extent=w.walls.extent;w.walls=kept;
  w.landscape={route,width,original,retained:kept.length};
  return w
 }
 const api={apply,distanceToRoute,distanceToSegment};
 if(typeof module!=='undefined')module.exports=api;else root.Landscape=api
})(globalThis);
