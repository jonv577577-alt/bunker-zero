'use strict';
// Same isometric projection and 2D engine as the surface. Blender module sprites are depth-sorted with actors.
function drawResident(g,images,n,t,size=1.85){
 const sign=n.dir&&Math.cos(n.dir)<0?-1:1,frame=n.walk?1+Math.floor(t*5)%2:0,id=n.id===1?1:0;
 g.save();g.fillStyle='#07101499';g.beginPath();g.ellipse(0,.01,.32,.13,0,0,Math.PI*2);g.fill();
 g.scale(sign,1);
 if(images.residents)g.drawImage(images.residents,frame*160,id*160,160,160,-size/2,-size*(.5+.63/2.4),size,size);
 else{
  g.fillStyle=id?'#80a562':'#4aa3ad';g.fillRect(-.22,-.76,.44,.44);
  g.fillStyle='#222a31';g.fillRect(-.19,-.34,.14,.34);g.fillRect(.05,-.34,.14,.34);
  g.fillStyle='#c39672';g.beginPath();g.arc(0,-.96,.21,0,Math.PI*2);g.fill()
 }
 g.restore()
}
const drawShelter=(()=>{
 const g=engine.ctx;
 const names=['Mara','Ivo'];
 function poly(c,points){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 function line(c,width,points){g.strokeStyle=c;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function oval(c,x,y,rx,ry){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 function light(x,y,r,c){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)}
 function text(str,x,y,size,color='#e7e9dd',align='center'){
  g.font='700 '+size+'px Arial, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(str,x,y)
 }
 return (a,h,integrity=100)=>{
  if(!a)return;
  const {w:W,h:H,dpr:r,images}=engine;const p=a.player,st=Shelter.stats(h,integrity);
  const narrow=W<H*.8,S=Math.max(16,Math.min((W-(narrow?14:100))/16.8,(H-(narrow?100:54))/9.65));
  g.setTransform(r,0,0,r,0,0);
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#050c12');bg.addColorStop(1,'#11252d');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.save();g.translate(W/2,H*(narrow?.49:.54));g.scale(S,S);
  const X=(x,y)=>(x-y-1)*.72,Y=(x,y)=>(x+y-11)*.36,pt=(x,y,z=0)=>[X(x,y),Y(x,y)-z];
  const quad=(x,y,w,d,z=0)=>[pt(x,y,z),pt(x+w,y,z),pt(x+w,y+d,z),pt(x,y+d,z)];
  const moduleImage=(idx,x,y,scale=3.54)=>{
   if(images.interior){g.drawImage(images.interior,idx%3*256,Math.floor(idx/3)*256,256,256,x-scale/2,y-scale*(.5+.55/3.54),scale,scale)}
   else {poly('#59666a',[[x-.62,y-.64],[x,y-.94],[x+.62,y-.64],[x,y-.34]]);poly('#203944',[[x-.62,y-.64],[x,y-.34],[x,y+.05],[x-.62,y-.25]]);poly('#334a53',[[x,y-.34],[x+.62,y-.64],[x+.62,y-.25],[x,y+.05]])}
  };
  poly('#17222a',[pt(0,10),pt(12,10),pt(12,10,-.3),pt(0,10,-.3)]);
  poly('#20343b',[pt(12,0),pt(12,10),pt(12,10,-.3),pt(12,0,-.3)]);
  for(let y=0;y<10;y++)for(let x=0;x<12;x++){
   const lit=(x*17+y*11)%5,colors=a.floor?['#263a43','#2d4149','#30464e','#293c44','#2c444d']:['#35454c','#3c4b50','#3b5055','#33474e','#405459'];
   poly(colors[lit],quad(x,y,1,1));
   line('#182b32',.018,[pt(x,y+1),pt(x+1,y+1),pt(x+1,y)])
   if((x+y*3)%7===0)line('#0f1f2866',.018,[pt(x+.16,y+.23),pt(x+.46,y+.42),pt(x+.72,y+.47)])
  }
  // Structural walls only at the two rear edges; front stays open for visibility.
  for(const [x1,y1,x2,y2] of [[0,0,12,0],[0,0,0,10]]){
   poly('#30444d',[pt(x1,y1),pt(x2,y2),pt(x2,y2,1.35),pt(x1,y1,1.35)]);
   poly('#66757a',[pt(x1,y1,1.35),pt(x2,y2,1.35),pt(x2+(x1===x2?.25:0),y2+(y1===y2?.25:0),1.35),pt(x1+(x1===x2?.25:0),y1+(y1===y2?.25:0),1.35)]);
   line('#17252d',.13,[pt(x1,y1,.27),pt(x2,y2,.27)]);line('#b48037',.048,[pt(x1,y1,.96),pt(x2,y2,.96)]);
   for(let i=1;i<Math.max(x2,y2);i+=2){
    const x=x1===x2?0:i,y=y1===y2?0:i;
    line('#1b2b35',.12,[pt(x,y),pt(x,y,1.35)]);
    line('#71929a',.036,[pt(x,y,.19),pt(x,y,1.18)])
   }
  }
  // Cable channels and vent grilles make the cutaway read as a working installation.
  for(let i=0;i<3;i++){
   const c=Shelter.slots[i],active=st.online[a.floor*3+i];
   line('#081c24',.105,[pt(c.x,.28),pt(c.x,.82),pt(c.x-.45,.82),pt(c.x-.45,1.28)]);
   line(active?'#7dbdb38c':'#516165',.026,[pt(c.x,.28),pt(c.x,.82),pt(c.x-.45,.82),pt(c.x-.45,1.28)])
  }
  for(const [x,y] of [[.85,4.35],[10.95,4.35],[.85,8.9],[10.95,8.9]]){
   poly('#142931',quad(x-.26,y-.36,.52,.72));
   for(let j=0;j<5;j++)line('#8c9fa266',.026,[pt(x-.2,y-.25+j*.12),pt(x+.2,y-.25+j*.12)])
  }
  for(let i=0;i<4;i++){const c=.72+i*3.1;line('#151f28',.036,[pt(c,0,.7),pt(c+.5,0,.7)]);line('#637d8644',.025,[pt(c,0,.74),pt(c+.5,0,.74)])}
  // Painted central path and directional markings.
  poly('#53605b77',quad(.65,5.15,10.7,1.5));
  for(let i=1;i<11;i++){line('#c9b57a77',.042,[pt(i,5.25),pt(i+.5,5.25)]);line('#c9b57a77',.042,[pt(i,6.52),pt(i+.5,6.52)])}
  const active=Shelter.nearby(a,h);
  const objects=[];
  for(let i=0;i<3;i++){
   const slot=a.floor*3+i,c=Shelter.slots[i],mod=h.rooms[slot],online=st.online[slot];
   const col=mod?(online?'#62d9b8':'#df794d'):'#d1a96a';
   poly('#172c36',quad(c.x-1.42,c.y-1.42,2.84,2.84));
   line(col,.045,[...quad(c.x-1.42,c.y-1.42,2.84,2.84),pt(c.x-1.42,c.y-1.42)]);
   for(let k=0;k<4;k++)line('#a58a5077',.055,[pt(c.x-1.4+k*.21,c.y+1.42),pt(c.x-1.58+k*.21,c.y+1.25)]);
   const xx=X(c.x,c.y),yy=Y(c.x,c.y);
   if(active?.kind==='slot'&&active.slot===slot)oval('#70efda35',xx,yy,1.33,.68);
   if(mod)objects.push({...c,kind:'module',mod,online});
   else{line('#d4b37a88',.075,[pt(c.x-.42,c.y),pt(c.x+.42,c.y)]);line('#d4b37a88',.075,[pt(c.x,c.y-.42),pt(c.x,c.y+.42)])}
  }
  for(const [q,kind] of [[Shelter.exit,a.floor?'terminal':'exit'],[Shelter.stairs,'stairs']]){
   poly('#73532944',quad(q.x-1.17,q.y-1.17,2.34,2.34));
   line('#d8ad67',.04,[...quad(q.x-1.17,q.y-1.17,2.34,2.34),pt(q.x-1.17,q.y-1.17)]);
   objects.push({...q,kind})
  }
  if(!a.floor)objects.push({...Shelter.recycler,kind:"recycler"});
  for(const npc of a.npcs)objects.push({...npc,kind:'npc'});
  objects.push({...p,kind:'player'});
  objects.sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const o of objects){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   g.save();g.translate(x,y);
   if(o.kind==='module'){
    oval('#06101599',0,.05,.97,.45);
    if(!o.online)g.globalAlpha=.55;
    moduleImage(Shelter.types[o.mod.type].icon,0,0,2.96);
    g.globalAlpha=1;
    if(o.online){
     light(0,-.42,.82,o.mod.type==='garden'?'#6dc79d36':'#53e1db24');
     const pulse=.5+.4*Math.sin(a.clock*2.7+o.x);g.globalAlpha=pulse;
     oval('#a2ffdd',.43,-.35,.055,.039);g.globalAlpha=1;
     if(o.mod.type==='workshop'&&a.clock%3.1<.14){light(.25,-.72,.24,'#ffb65c66');oval('#fff4ab',.23,-.73,.039,.037)}
    }
   }else if(['exit','terminal','stairs'].includes(o.kind)){
    moduleImage(o.kind==='terminal'?2:5,0,0,2.75);
    light(0,-.36,.71,o.kind==='stairs'&&!h.expanded?'#f08d4133':'#78ffe33b')
   }else if(o.kind==='recycler'){
    oval('#08101599',0,.05,.7,.34);if(images['items/recycler'])g.drawImage(images['items/recycler'],-1.12,-1.67,2.24,2.24);else moduleImage(2,0,0,2.2)
   }else if(o.kind==='npc'){
    drawResident(g,images,o,a.clock,1.78);
    if(o.id===0&&h.mission==='available')light(0,-1.2,.36,'#ffbf6a66')
   }
   else{
    oval('#64ffe32b',0,0,.51,.25);
    oval('#0a151d88',0,0,.37,.18);
    if(images.scout){
     const dir=p.dir||0,row=(Math.round(Math.atan2(Math.cos(dir),2*Math.sin(dir))*4/Math.PI)+8)%8;
     const frame=Math.hypot(p.vx,p.vy)>.08?1+Math.floor(a.clock*9)%8:0,size=2.1;
     g.drawImage(images.scout,frame*160,row*160,160,160,-size*.5,-size*(.5+.67/3.36),size,size)
    }else drawResident(g,images,{...p,id:0,walk:Math.hypot(p.vx,p.vy)>.08},a.clock,1.9)
   }
   g.restore()
  }
  // Labels remain legible above the modules and moving residents.
  const tags=[];
  function tag(label,detail,q,col,above,adaptive=false){
   const anchorX=X(q.x,q.y),anchorY=Y(q.x,q.y),fs=Math.max(.29,10.5/S),ds=Math.max(.23,8.5/S),w=Math.max(1.62,label.length*fs*.52,detail.length*ds*.50)+.22;
   let x=anchorX,y=anchorY-above;
   const box=(x,y)=>({x:x-w/2,y:y-.30,w,h:.70});
   const overlaps=(r)=>tags.some(k=>r.x<k.x+k.w+.08&&r.x+r.w+.08>k.x&&r.y<k.y+k.h+.08&&r.y+r.h+.08>k.y);
   if(adaptive&&overlaps(box(x,y))){
    for(const [dx,dy] of [[0,.76],[-1.2,-above],[1.2,-above],[0,-above-.78],[0,1.52]]){
     if(!overlaps(box(anchorX+dx,anchorY+dy))){x=anchorX+dx;y=anchorY+dy;break}
    }
    line(col,.024,[[anchorX,anchorY-.24],[x,y+(y>anchorY?-.3:.4)]])
   }
   tags.push(box(x,y));g.fillStyle='#07141bee';g.fillRect(x-w/2,y-.30,w,.70);
   text(label,x,y-.08,fs,'#edf4ee');text(detail,x,y+.19,ds,col)
  }
  for(let i=0;i<3;i++){
   const idx=a.floor*3+i,c=Shelter.slots[i],room=h.rooms[idx];
   tag(room?Shelter.types[room.type].name:'Bauplatz '+(idx+1),room?'ST '+room.level+' · '+(st.online[idx]?'AKTIV':'OHNE STROM'):'FREI',c,room?(st.online[idx]?'#83e6ba':'#f3a277'):'#e9c47f',room?-.75:.29)
  }
  tag(a.floor?'LEITSTAND':'AUSGANG',a.floor?'Versorgung':'Nordwald',Shelter.exit,'#93e4da',.97);
  tag(a.floor?'AUFSTIEG':'TIEFSEKTOR',a.floor?'Ebene 1':h.expanded?'Ebene 2':'VERSIEGELT',Shelter.stairs,h.expanded?'#93e4da':'#ffc17c',.97);
  if(!a.floor)tag('RECYCLING','Metall gewinnen',Shelter.recycler,'#b9c6ad',.94,true);
  for(const n of a.npcs)tag(names[n.id],n.id?'TECHNIK':h.mission==='available'?'AUFTRAG':'VERSORGUNG',n,'#83dacd',1.33,true);
  for(const x of [1,5,9]){const xx=X(x,.15),yy=Y(x,.15)-1.04;light(xx,yy,1.8,a.floor?'#277fd82a':'#ffe6ad38');oval('#fff3bc',xx,yy,.12,.045)}
  g.restore()
 }
})();
