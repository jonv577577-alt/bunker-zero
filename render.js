'use strict';
const engine=new BZEngine({canvas:document.querySelector("canvas")});
const drawScene=(()=>{
 const g=engine.ctx,tau=Math.PI*2;
 let W,H,S,dpr,fog;
 // Keep vector art available during decoding and if an image is missing.
 const images=engine.images;
 const strides=new WeakMap();
 let lastHero=null,prints=[],camera=null;
 function imprints(p,X,Y,t){
  if(lastHero!==p){
   prints=[];lastHero=p
  }
  const last=prints[prints.length-1];
  if(!last || Math.hypot(p.x-last.x,p.y-last.y)>.39){
   const dx=p.x-(last?.x??p.x),dy=p.y-(last?.y??p.y);
   prints.push({x:p.x,y:p.y,born:t,angle:Math.atan2((dx+dy)*.5,dx-dy),left:!last?.left})
  }
  prints=prints.filter(v=>t-v.born<5);
  for(const f of prints){
   const fade=(1-(t-f.born)/5)*.52;
   g.save();g.translate(X(f.x,f.y),Y(f.x,f.y));g.rotate(f.angle);
   g.translate(0,f.left?.094:-.094);g.globalAlpha=fade;
   oval('#e3f8fb',-.025,.015,.105,.047);
   oval('#3e627b',-.027,-.003,.1,.043);
   if(t-f.born<.19){
    let age=(t-f.born)*5;
    for(let j=0;j<4;j++)oval('#f0fcff',-age*.135*(1+j),age*(j-1.5)*.112,.036*(1-age),.029*(1-age))
   }
   g.restore()
  }
 }
 function footstep(e){
  let state=strides.get(e);
  if(!state){state={x:e.x,y:e.y,d:0};strides.set(e,state)}
  let delta=Math.hypot(e.x-state.x,e.y-state.y);
  state.x=e.x;state.y=e.y;state.d+=Math.min(delta,.24);
  return delta>.0001?1+Math.floor(state.d*8/1.61)%8:0
 }
 function prop(i,width,offset){
  g.drawImage(images.field,256*(i%3),256*Math.floor(i/3),256,256,-width/2,-width/2-offset,width,width)
 }
 function shade(x,y,w,h,c='#102035ac'){
  g.save();g.translate(x,y);g.scale(w,h);glow(0,0,1,c);g.restore()
 }
 const rnd=BZ.rng(997);
 const terrainNoise=(x,y,n)=>((Math.imul(x+123,73856093)^Math.imul(y+719,19349663)^Math.imul(n+23,83492791))>>>0)/4294967296;
 const flakes=Array.from({length:36},()=>[rnd(),rnd(),rnd()]);
 function poly(c,...v){g.fillStyle=c;g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fill()}
 function rect(c,...v){g.fillStyle=c;g.fillRect(...v)}
 function oval(c,x,y,a,b){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()}
 function line(c,w,...v){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
 function glow(x,y,r,c){let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'transparent');rect(l,x-r,y-r,2*r,2*r)}
 function cube(x,y,a,b,h,top,left,right){
  poly(left,x-a,y-h,x,y+b-h,x,y+b,x-a,y);
  poly(right,x,y+b-h,x+a,y-h,x+a,y,x,y+b);
  poly(top,x-a,y-h,x,y-b-h,x+a,y-h,x,y+b-h);
 }
 function bunker(level,t){
  if(images.station){
   shade(0,.17,2.22,1.14);
   const cell=Math.min(7,level)-2;
   if(cell>=0&&images.modules)g.drawImage(images.modules,cell%3*448,Math.floor(cell/3)*448,448,448,-2.1,-2.616,4.2,4.2);
   else g.drawImage(images.station,-2.1,-2.616,4.2,4.2);
   glow(-.31,-.34,.66,'#56fff449');
   glow(-.94,-1.65,.37,'rgba(255,69,23,'+(.34+.24*Math.sin(t*4))+')');
   for(let i=0;i<Math.min(level,7);i++)rect('#7effe9',-.61+i*.09,.847+i*.011,.066,.031);
   return
  }
  oval('#10243788',.15,.1,2.1,.84);
  cube(0,0,1.74,.86,.93,'#82979e','#344452','#223746');
  cube(0,-.93,1.86,.93,.16,'#d5e1df','#617b8b','#45606f');
  cube(0,-1.15,.91,.46,.17,'#8da8ad','#496575','#324e5d');
  for(let i=-2;i<=2;i++)line('#415564',.05,i*.13-.31,-1.48+i*.065,i*.13+.31,-1.17+i*.065);
  line('#263947',.053,-1,-1.08,-1,-2.47);
  line('#506b79',.055,-1.28,-2.15,-.72,-2.15);
  glow(-1,-2.48,.37,'#ff8144');oval('#ffeabd',-1,-2.48,.052,.052);
  poly('#0e1c28',-.54,.56,.54,.56,.54,-.31,-.54,-.31);
  for(let i=0;i<5;i++)rect('#304554',-.43,-.21+i*.14,.86,.1);
  line('#6ef8dc',.052,-.5,.55,-.5,-.32,.5,-.32,.5,.55);
  glow(0,-.26,.86,'#48ffce66');
  for(const a of [-1,1]){
   rect('#eeb76a',a*1.05-.16,-.29,.32,.075);
   glow(a*1.05,-.24,.52,'#feb05199')
  }
  for(let i=0;i<Math.min(level,7);i++)rect('#74ffe6',-.38+i*.11,.42,.075,.05)
 }
 function tree(h){
  g.scale(h,h);rect('#322f34',-.085,-.65,.17,.7);
  for(let i=0;i<3;i++){
   let y=-.24-i*.48,r=.72-.14*i;
   poly('#163341',-r,y,0,y-1.24,r,y,.14,y-.1,0,y+.1);
   poly('#255263',-r,y,0,y-1.24,-.12,y-.18);
   poly('#447780',0,y-1.24,.44*r,y-.41,0,y-.54,-r,y);
   poly('#bad3d4',0,y-1.24,.52*r,y-.43,0,y-.68,-.38*r,y-.46,-.31*r,y-.6,-.77*r,y-.24)
  }
 }
 function crate(o,t,active){
  const mast=o.type==='relay',pack=o.type==='pack',idx=mast?5:pack?4:o.tier;
  const color=mast?'#85ffe5':pack?'#ff9667':Supply.colors[idx];
  const size=mast?2.89:pack?1.14:1.57+o.tier*.057;
  shade(0,0,size*.48,size*.246);
  if(active)glow(0,-.21,.86,color+'70');
  if(images.supply)g.drawImage(images.supply,idx%3*256,Math.floor(idx/3)*256,256,256,-size/2,-size/2-(mast?.89:pack?.211:.26),size,size);
  else cube(0,0,.44,.22,.39,color,'#695137','#26394e');
  const y=-(mast?2.36:pack?.91:1.078)+.054*Math.sin(t*3+o.x);
  if(active){
   line('#071a26',.105,-.15,y-.09,0,y+.033,.15,y-.09);
   line(color,.052,-.15,y-.09,0,y+.033,.15,y-.09)
  }else if(mast||pack){
   glow(0,y,.36,color+'ab');
   poly(color,0,y-.119,.11,y,0,y+.119,-.11,y)
  }else{
   for(let i=0;i<=idx;i++)rect(color,(i-idx/2)*.094-.032,y,.065,.109)
  }
 }
 function reticle(x,y,r,c){
  for(const a of [-1,1])for(const b of [-1,1]){
   line('#0b1a2aa0',.065,x+a*(r-.135),y+b*r,x+a*r,y+b*r,x+a*r,y+b*(r-.135));
   line(c,.027,x+a*(r-.135),y+b*r,x+a*r,y+b*r,x+a*r,y+b*(r-.135))
  }
 }
 function ballistics(gun,X,Y,t,manual){
  const a=gun.aim;
  if(a?.enemy){
   const e=a.enemy;
   if(e.hp>0)reticle(X(e.x,e.y),Y(e.x,e.y)-.652,.48+gun.kick*.11+(gun.bloom||0)*1.55,'#ffd999')
  }
  if(manual&&a){
   const dx=.72*(a.x-a.y),dy=.36*(a.x+a.y);
   line('#edf8ff7d',.016,dx*.64,dy*.64-.693,dx*6,dy*6-.693);
   reticle(dx*3,dy*3-.693,.133,'#fff')
  }
  for(const b of gun.bullets){
   const x=X(b.x,b.y),y=Y(b.x,b.y)-.658;
   const dx=.72*(b.dx-b.dy),dy=.36*(b.dx+b.dy);
   const col=b.color|| (b.power===2?'#8efbff':'#ffd377');
   line(col+'af',.067,x-.63*dx,y-.63*dy,x,y);line('#fffce2',.026,x-.56*dx,y-.56*dy,x,y);
   glow(x,y,.234,col);
   if(b.distance<1.47)glow(x-dx*(b.distance-.86),y-dy*(b.distance-.86),.59,'#ffdf87')
  }
  for(const q of gun.impacts){
   const x=X(q.x,q.y),y=Y(q.x,q.y)-.65,f=q.age;
   g.save();g.globalAlpha=1-f/.44;
   if(f<.22){
    glow(x,y,.49,'#ffc56e');
    for(let i=0;i<8;i++){
     const a=i*2.4,r=(1.83+i%3)*f;
     line('#ffe689',.034,x+r*Math.cos(a),y+r*Math.sin(a)+3*f*f,x+(r+.133)*Math.cos(a),y+(r+.133)*Math.sin(a)+3*f*f)
    }
   }
   if(q.damage){
    const c=q.kill?'#ff715c':'#fffce1';
    for(let i of [-1,1])for(let j of [-1,1])line(c,.045,x+.084*i,y+.084*j,x+.208*i,y+.208*j);
    if(q.damage>1){g.fillStyle=c;g.font='bold 0.3px sans-serif';g.fillText('×2',x+.23,y-.31-f)}
   }
   g.restore()
  }
 }
 function expSprite(i,width,offset=.55){
  if(!images.expedition)return false;
  g.drawImage(images.expedition,256*(i%3),256*Math.floor(i/3),256,256,-width/2,-width*(.5+offset/3.54),width,width);return true
 }
 function resource(o,t,world){
  const c=o.nodeType==='contract',on=c&&o===world.contract?.steps[world.contract.index],def=c?{sprite:world.region==='north'&&world.contract.steps.indexOf(o)>0?8:4,color:'#dca9ff'}:Regions.nodeInfo[o.nodeType];
  const color=def.color,r=c?1.1:.55;
  if(c||world.work?.node===o)oval(o.done?'#508b7e20':color+'24',0,.02,r,r*.49);
  if(o.done)g.globalAlpha=.46;
  if(!expSprite(def.sprite,c?3.5:2.55))cube(0,0,r*.7,r*.35,c?.8:.45,color,'#233c48','#172c36');
  if(on){glow(0,-.55,1.04,'#c4a0ff3b');line('#e3bbff',.05,-.13,-1.7,-.02,-1.5,.12,-1.7)}
  else if(!c&&world.work?.node===o)glow(0,-.46,.45,color+'45');
  if(on||!c&&world.work?.node===o){
   g.font='700 .23px Arial';g.textAlign='center';g.fillStyle='#061521d9';const text=c?o.name:Regions.label(o),w=Math.max(1.05,text.length*.11);
   g.fillRect(-w/2,-1.65,w,.28);g.fillStyle=color;g.fillText(text,0,-1.44)
  }
 }
 function lifeArt(o,t,world){
  const faction=Living.factions[o.faction],color=faction?.color||'#ffd27a';
  if(o.lifeType==='npc'){
   shade(0,.01,.43,.22);
   const img=images.travelers,sign=Math.cos(o.dir)<0?-1:1,frame=o.walk?1+Math.floor(t*5)%2:0,size=1.98;
   g.save();g.scale(sign,1);
   if(img)g.drawImage(img,frame*160,o.id*160,160,160,-size/2,-size*(.5+.63/2.4),size,size);
   else if(typeof drawResident!=='undefined')drawResident(g,images,o,t,size);
   g.restore();

  }else{
   const i=o.lifeType==='camp'?(o.faction==='wardens'?0:1):Living.events[o.def].id==='signal'?3:2;
   const size=o.lifeType==='camp'?3.65:2.85;
   oval(color+'24',0,0,o.lifeType==='camp'?1.45:.8,o.lifeType==='camp'?.72:.4);
   if(o.lifeType==='event'&&Living.events[o.def].id==='courier'&&images.travelers){const sz=2.15;g.drawImage(images.travelers,0,160,160,160,-sz/2,-sz*(.5+.63/2.4),sz,sz)}
   else if(images.living)g.drawImage(images.living,i%2*256,Math.floor(i/2)*256,256,256,-size/2,-size*(.5+.55/3.54),size,size);
   else cube(0,0,.61,.32,.78,color,'#233c48','#172c36');
   glow(0,-.8,o.lifeType==='camp'?.82:1.04,color+'4b');

   if(o.lifeType==='event'){const f=Math.max(0,o.left/120);g.strokeStyle=color;g.lineWidth=.035;g.beginPath();g.ellipse(0,0,1.05,.51,0,-Math.PI/2,-Math.PI/2+tau*f);g.stroke()}
  }
 }
 function unit(e,hero,t,dir,walk,p,beam,weapon){
  const image=hero?(images[weapon]||images.scout):images.raider;
  if(image){
   const dx=p.x-e.x,dy=p.y-e.y;
   const a=hero?dir:e.face??(e.tactics?.alert>0?Math.atan2((e.tactics.fx+e.tactics.fy)*.5,e.tactics.fx-e.tactics.fy):Math.atan2((dx+dy)*.5,dx-dy));
   const row=(Math.round(Math.atan2(Math.cos(a),2*Math.sin(a))*4/Math.PI)+8)%8;
   const moving=footstep(e);
   const action=hero?!!beam:(e.wind>0&&e.wind<.20)||Math.hypot(dx,dy)<.94&&!BZ.atHome(p)&&t%0.52<.21;
   const cell=action?9:moving;
   shade(0,0,.57,.261);shade(.24,.09,.51,.226,'#15263d69');
   const size=2.32;
   g.save();
   if(e.stagger>0){const impulse=Math.min(1,e.stagger*5);g.translate((e.recoil?.x-e.recoil?.y||.1)*impulse*.14,0);g.rotate(impulse*.08*(hero?-1:1))}
   if(hero&&beam){g.translate(-Math.cos(dir)*.095,-Math.sin(dir)*.055)}
   g.drawImage(image,cell*160,row*160,160,160,-size*.5,-size*(.5+.67/3.36),size,size);g.restore();
   if(hero&&beam){const x=Math.cos(dir)*.55,y=Math.sin(dir)*.31-.69;glow(x,y,.46,'#ffd076ab');oval('#fff7d2',x,y,.09,.047)}
   if(!hero&&(e.hp<e.max||e.wind>0||Math.hypot(dx,dy)<5)){
    rect('#182437',-.334,-1.53,.668,.081);rect('#ff6548',-.32,-1.518,.64*e.hp/e.max,.056);
    if(e.tactics?.plates)for(let i=0;i<e.tactics.initial;i++)rect(i<e.tactics.plates?'#87dce8':'#253b4a',-.32+i*.21,-1.42,.17,.043)
   }
   return
  }
  const coat=hero?'#efac53':e.max===5?'#723447':'#ac4c43',dark='#192633',light=hero?'#ffe1a6':'#ff9070';
  oval('#14213988',0,.02,.42,.18);
  const stride=walk?.085*Math.cos(t*15):0;
  for(let a of [-1,1]){
   rect(dark,a*.105-.075,-.35,.15,.35+a*stride);
   rect('#111c28',a*.105-.08,-.09+a*stride,.19,.11)
  }
  rect(dark,-.25,-.74,.5,.49);rect(coat,-.22,-.7,.44,.36);
  rect('#304350',-.13,-.64,.26,.22);
  rect(light,-.19,-.7,.38,.055);
  for(let i of [-1,1]){oval(coat,i*.225,-.56,.1,.15);rect(dark,i*.22-.073,-.5,.15,.12)}
  oval(dark,0,-.86,.255,.27);oval(hero?'#567680':coat,0,-.93,.24,.19);
  rect(dark,-.24,-.94,.48,.17);rect(hero?'#91fbff':'#ff6848',-.155,-.91,.31,.07);
  if(hero){
   g.save();g.translate(0,-.48);g.rotate(dir);
   rect('#0c1923',.12,-.068,.55,.133);rect('#53636c',.22,-.072,.28,.052);rect('#111d24',.65,-.04,.15,.08);g.restore()
  }else{
   glow(0,-.87,.47,'#ff2b1544');rect('#1a1a29',-.32,-1.35,.64,.075);rect('#ff8561',-.32,-1.35,.64*e.hp/e.max,.075)
  }
 }
 function support(drone,X,Y,t){
  const x=X(drone.x,drone.y),z=Y(drone.x,drone.y);
  const y=z-1.34-.36*(1-drone.launch)+Math.sin(t*3.7)*.076;
  shade(x,z,.45,.197,'#10304c85');
  for(let signal of [drone.shot,drone.pick])if(signal){
   const tx=X(signal.x,signal.y),ty=Y(signal.x,signal.y)-(signal===drone.pick?.21:.58);
   line('#00d4ff82',.091,x,y,tx,ty);line('#a9ffff',.019,x,y,tx,ty);
   glow(tx,ty,.49,'#42f5ff')
  }
  const frame=Math.floor(t*44)%8;
  if(images.drone)g.drawImage(images.drone,frame%4*192,Math.floor(frame/4)*192,192,192,x-.648,y-.648,1.296,1.296);
  else{oval('#ffbc49',x,y,.25,.15);rect('#103146',x-.17,y-.04,.34,.09)}
  glow(x-.03,y+.075,.21,'#6ffaff8c')
 }
 return function({p,world,level,t,beam,hit,dir,walk,drone,buildTime=-10,gun,loot,manual}){
  let w=engine.w,h=engine.h,r=engine.dpr;
  if(w!==W||h!==H||r!==dpr){
   W=w;H=h;dpr=r;S=Math.min(W/10.3,H/7.45);
   fog=g.createRadialGradient(W/2,H/2,H*.19,W/2,H/2,Math.hypot(W,H)*.54);fog.addColorStop(0,'#14243200');fog.addColorStop(1,'#071628cf')
  }
  const palette=typeof Progress!=='undefined'&&Progress.regions[world.region]?.colors||['#172d40','#85a4b6','#c9ebf3','#385362'];
  g.setTransform(r,0,0,r,0,0);rect(palette[0],0,0,W,H);
  // Look a little ahead of motion instead of hard-locking the hero to the exact centre.
  // Fixed time smoothing keeps the camera stable when changing direction or pausing.
  if(!camera||camera.hero!==p||t<camera.t)camera={hero:p,t,x:0,y:0};
  const cameraDt=Math.min(.1,Math.max(0,t-camera.t)),blend=1-Math.exp(-cameraDt*5.8);
  const vx=p.vx||0,vy=p.vy||0,leadX=Math.max(-.82,Math.min(.82,(vx-vy)*.18)),leadY=Math.max(-.48,Math.min(.48,(vx+vy)*.105));
  camera.x+=(leadX-camera.x)*blend;camera.y+=(leadY-camera.y)*blend;camera.t=t;
  const centerX=W/2-camera.x*S,centerY=H*.585-camera.y*S;
  g.save();g.translate(centerX,centerY);g.scale(S,S);
  const X=(a,b)=>(a-p.x-b+p.y)*.72,Y=(a,b)=>(a-p.x+b-p.y)*.36;
  const n=world.size||BZ.N;
  poly(palette[1],X(0,0),Y(0,0),X(n,0),Y(n,0),X(n,n),Y(n,n),X(0,n),Y(0,n));
  // Orthographic Blender ground atlas in world space. Adjacent tiles mirror so
  // opposite edges meet instead of revealing a square texture grid.
  if(images.terrain&&world.landscape){
   const tile=8,frame=world.region==='ash'?1:world.region==='rift'?2:0;
   const reach=Math.ceil((W/S+H/S)*.95)+tile;
   g.save();
   for(let a=Math.floor((p.x-reach)/tile);a<=Math.floor((p.x+reach)/tile);a++)
   for(let b=Math.floor((p.y-reach)/tile);b<=Math.floor((p.y+reach)/tile);b++){
    const x=a*tile,y=b*tile,px=X(x+tile/2,y+tile/2),py=Y(x+tile/2,y+tile/2);
    if(Math.abs(px)>W/S/2+tile||Math.abs(py)>H/S/2+tile/2)continue;
    g.save();g.translate(px,py);g.transform(.72,.36,-.72,.36,0,0);g.scale(a%2?-1:1,b%2?-1:1);
    g.drawImage(images.terrain,frame*512,0,512,512,-tile/2-.025,-tile/2-.025,tile+.05,tile+.05);g.restore()
   }
   // Worn, broad emergency trail links actual navigable corridors.
   const route=world.landscape.route;
   g.lineCap='round';g.lineJoin='round';
   for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(Math.min(BZ.dist(p,a),BZ.dist(p,b))>reach+len)continue;
    for(let j=0;j<len;j+=.25){
     const u=j/len,wx=a.x+dx*u,wy=a.y+dy*u;
     if(BZ.dist({x:wx,y:wy},p)>reach)continue;
     const q=terrainNoise(i,j*40|0,17),v=terrainNoise(i,j*28|0,19);
     const x=X(wx,wy),y=Y(wx,wy);
     oval(palette[3]+'16',x+(q-.5)*.27,y+(v-.5)*.13,.52+q*.18,.18+v*.10);
     for(const offset of [-.23,.23])oval(palette[0]+'13',X(wx-dy/len*offset,wy+dx/len*offset),Y(wx-dy/len*offset,wy+dx/len*offset),.15+q*.06,.055);
    }
   }
   // A low-contrast perimeter is drawn only near the true traversal limit.
   if(Math.min(p.x,p.y,n-p.x,n-p.y)<reach){
    const edges=[[{x:.5,y:.5},{x:n-.5,y:.5}],[{x:n-.5,y:.5},{x:n-.5,y:n-.5}],[{x:n-.5,y:n-.5},{x:.5,y:n-.5}],[{x:.5,y:n-.5},{x:.5,y:.5}]];
    g.setLineDash([.18,.44]);for(const [a,b] of edges)line('#ced5d050',.045,X(a.x,a.y),Y(a.x,a.y),X(b.x,b.y),Y(b.x,b.y));g.setLineDash([]);
   }
   g.restore();
  }else{
  // Vector fallback while the texture loads.
  for(let a=Math.max(0,Math.floor(p.x-15));a<Math.min(n,p.x+15);a++)for(let b=Math.max(0,Math.floor(p.y-15));b<Math.min(n,p.y+15);b++){
   const q=terrainNoise(a,b,0),j=terrainNoise(a,b,1),x=X(a+q,b+j),y=Y(a+q,b+j);
   if(Math.abs(x)>W/S/2+2||Math.abs(y)>H/S/2+2)continue;
   if(q>.46)oval(j>.5?palette[2]+'2c':palette[3]+'2c',x,y,q*.78,q*.35);
   else if(q>.14)line(palette[2]+'4a',.023,x,y,x+j*.25,y+j*.105);
   else line(palette[3]+'99',.025,x-.06,y-.09,x,y,x+.05,y-.16)
  }
  }
  // Distinct wide lanes through the industrial yards and marked research sites.
  if(world.region==='ash'){
   for(let i=8;i<n-1;i+=2){
    line('#634d4388',.8,X(i,11),Y(i,11),X(i+1.9,11),Y(i+1.9,11));
    line('#d8b27f77',.055,X(i,11),Y(i,11),X(i+1,11),Y(i+1,11));
   }
  }else if(world.region==='rift'){
   for(let i=32;i<n-1;i+=2){
    const y=n*.46+Math.sin(i*.22)*2.1;
    line('#305b6c66',.23,X(i,y),Y(i,y),X(i+2,y+.3),Y(i+2,y+.3))
   }
  }
  const sky=g.createLinearGradient(-5,-3,4,4);
  sky.addColorStop(0,palette[2]+'33');sky.addColorStop(.48,palette[2]+'24');sky.addColorStop(1,palette[3]+'17');
  rect(sky,-W/S,-H/S,2*W/S,2*H/S);
  const hx=X(8,8),hy=Y(8,8);
  if(!world.landscape)for(let i=0;i<40;i++){
   const a=8.5+i*.61,b=7.7+Math.sin(i*.27)*.42;
   for(let j of [-1,1])line('#38536255',.1,X(a,b+j*.34),Y(a,b+j*.34),X(a+.46,b+j*.34),Y(a+.46,b+j*.34))
  }
  oval(world.fort?.raid?'#f8503c20':'#80b9a515',hx,hy,2.34,1.17);g.strokeStyle=world.fort?.raid?'#ff7d55bb':'#98b9a47c';g.lineWidth=.033;g.setLineDash([.15,.11]);g.beginPath();g.ellipse(hx,hy,2.34,1.17,0,0,tau);g.stroke();g.setLineDash([]);
  const active=world.relay?Supply.nearest(world,p,level):null;
  if(world.relay?.phase==='charging'){
   const q=world.relay,x=X(q.x,q.y),y=Y(q.x,q.y);
   oval('#41ebe92b',x,y,2.648,1.324);g.beginPath();g.ellipse(x,y,2.648,1.324,0,-Math.PI/2,-Math.PI/2+tau*q.time/(q.required||8));
   g.lineWidth=.078;g.strokeStyle='#66ffdb';g.stroke()
  }
  const hazard=world.relay?.hazard,blast=world.relay?.blast;
  if(hazard){
   const x=X(hazard.x,hazard.y),y=Y(hazard.x,hazard.y);
   const f=1-hazard.left/(hazard.duration||1.25);
   oval('#ff2d3059',x,y,1.253,.626);
   g.strokeStyle='#ff452e';g.lineWidth=.056;
   g.beginPath();g.ellipse(x,y,1.253,.626,0,0,tau);g.stroke();
   g.strokeStyle='#fff2c1';g.beginPath();g.ellipse(x,y,1.25*f,.625*f,0,0,tau);g.stroke()
  }
  if(blast?.left>0){
   const x=X(blast.x,blast.y),y=Y(blast.x,blast.y);
   g.save();g.globalAlpha=blast.left/.32;glow(x,y,2.1,'#ff5521');oval('#ffe090cf',x,y,1.34,.67);g.restore()
  }
  if(world.work){
   const q=world.work.node,x=X(q.x,q.y),y=Y(q.x,q.y),f=Math.min(1,world.work.elapsed/world.work.duration);
   oval('#71eedb30',x,y,1.52,.76);g.strokeStyle='#7dffdb';g.lineWidth=.065;g.beginPath();g.ellipse(x,y,1.52,.76,0,-Math.PI/2,-Math.PI/2+tau*f);g.stroke()
  }
  for(const e of world.enemies)if(e.hp>0&&e.aimAt){
   const x=X(e.aimAt.x,e.aimAt.y),y=Y(e.aimAt.x,e.aimAt.y);
   oval('#ff4a424a',x,y,.95,.48);line('#ff885c9a',.027,X(e.x,e.y),Y(e.x,e.y)-.68,x,y);
   g.strokeStyle='#ff855e';g.lineWidth=.035;g.beginPath();g.ellipse(x,y,.95,.48,0,0,tau);g.stroke()
  }
  imprints(p,X,Y,t);
  const objects=[...world.walls.filter(o=>!o.fortPart),...(world.fort?.objects||[]),...world.items,...(world.nodes||[]).filter(n=>!n.gathered),...(world.contract?.steps||[]),...world.enemies.filter(e=>e.hp>0&&(!world.fort?.raid||e.raid)),...(world.rescue?[world.rescue]:[]),...(world.life?.camps||[]),...(world.life?.npcs||[]),...(world.life?.event&&!world.life.event.done?[world.life.event]:[]),p].filter(o=>Math.abs(X(o.x,o.y))<W/S/2+2&&Math.abs(Y(o.x,o.y))<H/S/2+4).sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const o of objects)if(o.kind){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   const radius=o.kind==='bunker'?1.99:o.kind==='tree'?o.h*.8:.82;
   shade(x,y,radius*1.12,radius*.55,'#18272f78');
   g.save();g.translate(x,y);g.rotate(.37);shade(radius*.72,0,radius*1.55,radius*.38,'#17272d65');g.restore()
  }
  for(let o of objects){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   g.save();g.translate(x,y);
   if(o.kind&&Math.abs(x)<1.28&&y>0&&y<3.2)g.globalAlpha=.29;
   if(o.kind==='bunker')bunker(level,t);
   else if(o.kind==='fort'){
    const i=o.hp<=0?5:o.type==='door'?(o.open?4:1):o.type==='trap'?2:o.type==='lamp'?3:0;
    const size=3.0;
    if(images.fortify)g.drawImage(images.fortify,i%3*256,Math.floor(i/3)*256,256,256,-size/2,-size*(.5+.53/3),size,size);
    else cube(0,0,.62,.31,o.hp<=0?.18:o.type==='lamp'?1.55:o.type==='trap'?.22:.88,'#829ca7','#405768','#283e49');
    if(o.powered&&o.hp>0){glow(0,o.type==='lamp'?-1.25:-.18,o.type==='lamp'?2.0:.64,o.type==='lamp'?'#fff4c66b':'#83efff75')}
    if(o.hp>0&&typeof Fortify!=='undefined'&&(world.fort.raid||o.hp<Fortify.types[o.type].hp)){
     const hp=o.hp/Fortify.types[o.type].hp;rect('#17272ded',-.46,-1.61,.92,.10);rect(hp<.4?'#f49564':'#8fe4ca',-.43,-1.59,.86*hp,.06)
    }
   }
   else if(['tank','pipe','crystal'].includes(o.kind)){
    const i=o.kind==='tank'?5:o.kind==='pipe'?6:7;
    if(!expSprite(i,3.0*o.h))cube(0,0,.62,.31,o.h,palette[2],palette[3],palette[0])
   }else if(o.kind==='tree'&&images.field)prop(Math.floor(o.x*10)%2,2.85*o.h,.995*o.h);
   else if(o.kind==='rock'&&images.field)prop(2,1.82,.31);
   else if(o.kind==='ruin'&&images.field)prop(3,2.05,.41);
   else if(o.kind==='tree')tree(o.h);
   else if(o.kind==='ruin'){
    cube(0,0,.62,.31,o.h,'#d3e6eb','#435866','#2f4755');
    for(let i=0;i<3;i++)line('#c8a167',.071,-.56+i*.15,-o.h+.25+i*.069,-.44+i*.15,-o.h+.16+i*.069)
   }else if(o.kind==='rock'){
    poly('#354c61',-.66,0,-.42,-.56,.25,-.68,.61,-.23,.49,.11,0,.28);
    poly('#526b7a',-.66,0,-.42,-.56,.11,-.32,0,.28);
    poly('#bdd2da',-.56,-.32,-.36,-.63,.2,-.75,.55,-.39,.12,-.25,-.25,-.42)
   }else if(o.lifeType){lifeArt(o,t,world)}else if(o.nodeType){resource(o,t,world)}else if(o===world.rescue){
    if(!o.found){oval('#58dfff45',0,0,.64,.31);glow(0,-.55,.65,'#71e8ff40')}
    if(typeof drawResident!=='undefined')drawResident(g,images,{...o,id:1},t,1.98);
    g.font='bold .25px system-ui';g.textAlign='center';g.fillStyle='#061521d9';g.fillRect(-.62,-1.62,1.24,.32);g.fillStyle='#a1f3ff';g.fillText('IVO',0,-1.38);
   }else if(o.type)crate(o,t,o===active);
   else{
    if(o.wind>0){oval('#ff3d3066',0,0,1.06,.53);glow(0,-.67,.93,'#ff5831a2')}
    if(o.flash>0)glow(0,-.63,.84,'#ffee9c');
    if(o.variant==='runner')g.scale(.86,.86);else if(o.max>=5)g.scale(1.19,1.19);if(o.variant==='shooter')glow(0,-.67,.66,'#c78dff46');unit(o,o===p,t,dir,o===p?walk:BZ.dist(o,p)<7,p,beam,gun?.id)}
   g.restore()
  }
  if(gun)ballistics(world.incoming?.length?{...gun,bullets:gun.bullets.concat(world.incoming)}:gun,X,Y,t,manual);
  if(loot?.shield&&hit>0)oval('#65ecff26',0,-.66,.63,.79);
  if(t-buildTime<1.24){
   const phase=(t-buildTime)/1.24;
   g.save();g.globalAlpha=1-phase;g.strokeStyle='#90fff0';g.lineWidth=.042;
   g.beginPath();g.ellipse(hx,hy,.4+phase*3,.2+phase*1.5,0,0,tau);g.stroke();
   for(let i=0;i<18;i++){
    const a=i*2.4,x=hx+Math.cos(a)*(1+phase*.87),y=hy-1.3+Math.sin(a)*.39-phase*(1+i%4*.58);
    line('#b4fff1',.044,x,y,x,y-.149)
   }
   g.restore()
  }
  if(drone)support(drone,X,Y,t);

  g.restore();rect(fog,0,0,W,H);
  const conditions=typeof Living!=='undefined'?Living.conditions(world.life):{night:0,weather:'clear'};
  if(conditions.night>.005){
   const darkness=g.createRadialGradient(centerX,centerY,H*.115,centerX,centerY,Math.max(W,H)*.65);
   darkness.addColorStop(0,'rgba(9,17,45,'+conditions.night*.10+')');darkness.addColorStop(.50,'rgba(9,17,45,'+conditions.night*.45+')');darkness.addColorStop(1,'rgba(2,7,23,'+conditions.night*.83+')');rect(darkness,0,0,W,H);
   glow(centerX,centerY,H*.13,'rgba(255,215,146,'+conditions.night*.18+')')
  }
  if(conditions.weather==='fog'){
   const mist=g.createLinearGradient(0,0,W,H);mist.addColorStop(0,'#c7e4ea70');mist.addColorStop(.45,'#cedfe82c');mist.addColorStop(1,'#bdcfdd70');rect(mist,0,0,W,H)
  }
  const storm=conditions.weather==='storm',density=storm?2:1;
  for(let i=0;i<flakes.length*density;i++){
   const [a,b,c]=flakes[i%flakes.length],offset=i>=flakes.length?W*.4:0;
   const x=(a*W+offset+t*(storm?95:9)*c)%W,y=(b*H+t*(storm?60:9+17*c))%H;
   if(storm)line(world.region==='ash'?'#eec7a491':'#dbf7f5a1',.8,x,y,x-9*c,y-4*c);
   else oval(palette[2]+'77',x,y,c+.4,c+.4);
  }
  // Screen-space labels are sorted by interaction relevance and placed out of one another's way.
  const labelBoxes=[];
  for(const o of objects.filter(q=>q.lifeType&&(BZ.dist(q,p)<4.5||q.lifeType==='event'&&world.life?.tracked)).sort((a,b)=>BZ.dist(a,p)-BZ.dist(b,p))){
   const f=Living.factions[o.faction],c=f?.color||'#ffdc85',px=centerX+X(o.x,o.y)*S,py=centerY+Y(o.x,o.y)*S;
   if(px<12||px>W-12||py<0||py>H)continue;
   const label=o.lifeType==='camp'?f.name:o.lifeType==='npc'?o.name+(o.role==='scout'?' · Späher':''):Living.label(o),size=10;
   g.font='700 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';
   const width=Math.max(42,label.length*5.7+10),top=py-(o.lifeType==='camp'?1.96:1.43)*S;
   let y=top;for(let i=0;i<5;i++){if(labelBoxes.every(q=>Math.abs(q.x-px)>(q.w+width)/2+2||Math.abs(q.y-y)>16))break;y-=17}
   const x=Math.max(width/2+2,Math.min(W-width/2-2,px));y=Math.max(12,y);
   if(y!==top)line(c+'66',1,x,y+7,px,top+7);rect('#0a1823e8',x-width/2,y-8,width,16);g.fillStyle=c;g.fillText(label,x,y);
   labelBoxes.push({x,y,w:width});
  }
  g.textBaseline='alphabetic';
  if(world.relay&&loot){
   const q=world.rescue?(world.rescue.found?null:world.rescue):(typeof Living!=='undefined'&&Living.marker(world))|| (world.contract?.tracked?(world.contract.done?null:world.contract.steps[world.contract.index]):Supply.marker(world,p,loot));
   if(q&&BZ.dist(p,q)>1.39){
    const dx=X(q.x,q.y),dy=Y(q.x,q.y);
    g.save();g.translate(centerX,centerY);g.rotate(Math.atan2(dy,dx));g.translate(Math.min(Math.hypot(dx,dy)*S*.71,Math.min(W,H)*.261),0);
    poly('#36221d',13,0,-8,-10,-4,0,-8,10);poly(q===world.rescue?'#76eaff':q.nodeType==='contract'?'#dca9ff':q.lifeType==='event'?'#ffde87':'#ffbe59',9,0,-5,-7,-2,0,-5,7);g.restore()
   }
  }
  if(!BZ.atHome(p)){
   g.save();g.translate(centerX,centerY);g.rotate(Math.atan2(hy,hx));g.translate(Math.min(W,H)*.19,0);
   poly('#0e3540',14,0,-9,-11,-5,0,-9,11);poly('#77ffdb',10,0,-6,-8,-2,0,-6,8);g.restore()
  }
  if(hit>0)rect('rgba(209,43,17,'+hit*.65+')',0,0,W,H)
 }
})();
