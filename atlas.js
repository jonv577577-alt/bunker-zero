'use strict';
// Pauseable tactical map uses the same canvas to avoid an extra high-density backing store.
function drawAtlas(world,p,t){
 const {ctx:g,w:W,h:H,dpr:r}=engine,def=Progress.regions[world.region],portrait=W<H*.8,n=world.size,sz=Math.max(50,Math.min(portrait?W-24:W*.62-32,portrait?H*.59:H-40)),ox=portrait?(W-sz)/2:Math.max(14,(W*.63-sz)/2),oy=portrait?30:(H-sz)/2,k=sz/n;
 g.setTransform(r,0,0,r,0,0);g.fillStyle='#061118';g.fillRect(0,0,W,H);
 g.fillStyle='#182a32';g.fillRect(ox,oy,sz,sz);g.strokeStyle='#5e8a95';g.lineWidth=1.5;g.strokeRect(ox,oy,sz,sz);
 const x=v=>ox+v*k,y=v=>oy+v*k;
 for(let a=0;a<n;a+=4)for(let b=0;b<n;b+=4){
  g.fillStyle=world.visited.has(Math.floor(a/4)+','+Math.floor(b/4))?'#29464b':'#111f28';
  g.fillRect(x(a)+.5,y(b)+.5,Math.min(4,n-a)*k-1,Math.min(4,n-b)*k-1)
 }
 for(const wall of world.walls)if(Regions.visible(world,wall)){
  g.fillStyle=wall.kind==='bunker'?'#86dfdb':wall.kind==='ruin'||wall.kind==='tank'?'#aab2a0':'#6d8b8b';
  g.fillRect(x(wall.x)-1,y(wall.y)-1,Math.max(1.3,wall.r*k*.9),Math.max(1.3,wall.r*k*.9))
 }
 function dot(q,c,size=3){
  g.fillStyle=c;g.beginPath();g.arc(x(q.x),y(q.y),size,0,Math.PI*2);g.fill()
 }
 const labelBoxes=[];
 function txt(label,q,col){
  g.font='700 11px Arial';g.fillStyle='#06131de9';const len=label.length*6.2;
  const xx=Math.max(ox+2,Math.min(ox+sz-len-6,x(q.x)+6));let yy=Math.max(oy+11,Math.min(oy+sz-3,y(q.y)-5)),start=yy;
  for(let i=0;i<9;i++){
   if(labelBoxes.every(b=>xx>b.x+b.w||xx+len<b.x||Math.abs(yy-b.y)>15))break;
   yy=Math.max(oy+11,Math.min(oy+sz-3,start+(i%2===0?1:-1)*Math.ceil((i+1)/2)*16))
  }
  labelBoxes.push({x:xx,y:yy,w:len+4});
  if(yy!==start){g.strokeStyle=col+'88';g.lineWidth=.8;g.beginPath();g.moveTo(x(q.x),y(q.y));g.lineTo(xx,yy-3);g.stroke()}
  g.fillRect(xx-2,yy-11,len+4,15);g.fillStyle=col;g.textAlign='left';g.fillText(label,xx,yy)
 }
 for(const q of world.items)if(Regions.visible(world,q))dot(q,q.type==='relay'?'#ffcd70':'#f6df98',q.type==='relay'?4:2.5);
 for(const q of world.nodes)if(Regions.visible(world,q))dot(q,q.gathered?'#516267':Regions.nodeInfo[q.nodeType].color,q.gathered?1.7:2.4);
 for(const e of world.enemies)if(e.hp>0&&BZ.dist(p,e)<8&&Regions.visible(world,e))dot(e,'#f77d6e',2.2);
 for(let i=0;i<world.contract.steps.length;i++){
  const q=world.contract.steps[i];dot(q,q.done?'#628f8a':i===world.contract.index?'#e1b8ff':'#936eac',i===world.contract.index?5:3);
  if(i===world.contract.index&&!q.done)txt(q.name,q,'#e6c1fc')
 }
 if(world.life){
  for(const q of world.life.camps){const f=Living.factions[q.faction];dot(q,f.color,4.6);txt(f.name,q,f.color)}
  for(const q of world.life.npcs)if(Regions.visible(world,q))dot(q,Living.factions[q.faction].color,2);
  const event=world.life.event;
  if(event&&!event.done){dot(event,'#ffdb85',5);txt(Living.label(event),event,'#ffdb85')}
 }
 dot(BZ.home,'#72ffda',5);txt('Bunker',BZ.home,'#72ffda');
 if(world.rescue&&!world.rescue.found){dot(world.rescue,'#7aeaff',4);txt('Ivo',world.rescue,'#7aeaff')}
 g.strokeStyle='#6ffff384';g.lineWidth=1.2;g.beginPath();g.arc(x(p.x),y(p.y),(6+Math.sin(t*4)*1.5),0,Math.PI*2);g.stroke();dot(p,'#fff',3.3);
 g.font='700 12px Arial';g.fillStyle='#adcbd0';g.textAlign='left';g.fillText(def.name+' · '+n*4+' × '+n*4+' m',ox,Math.max(13,oy-5));
 g.textAlign='right';g.fillText('N ↑',ox+sz,Math.max(13,oy-5));
}
