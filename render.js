'use strict';
const drawScene=(()=>{
 const canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),tau=Math.PI*2;
 let W,H,S,dpr,fog;
 // Keep vector art available during decoding and if an image is missing.
 const images={};
 if(typeof Image!=='undefined')for(const name of ['field','station','scout','raider']){
  const img=new Image();img.onload=()=>images[name]=img;img.src='./'+name+'.webp'
 }
 const strides=new WeakMap();
 let lastHero=null,prints=[],bursts=[],seenBeam=null;
 function imprints(p,X,Y,t){
  if(lastHero!==p){
   prints=[];bursts=[];lastHero=p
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
 function impacts(beam,X,Y,t){
  if(beam&&seenBeam!==beam){seenBeam=beam;bursts.push({...beam,time:t})}
  bursts=bursts.filter(b=>t-b.time<.34);
  for(const b of bursts){
   const age=t-b.time,x=X(b.x,b.y),y=Y(b.x,b.y)-.54;
   g.save();g.globalAlpha=1-age/.34;
   for(let i=0;i<10;i++){
    const a=i*2.4,speed=1.5+(i%3)*.86,vx=speed*Math.cos(a),vy=speed*Math.sin(a)-1.14;
    const bx=x+vx*age,by=y+vy*age+age*age*5;
    line(i%2?'#ffbf49':'#fff9b0',.031,bx,by,bx+.05*vx,by+.05*vy)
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
 const marks=Array.from({length:2700},()=>[rnd()*34,rnd()*34,rnd(),rnd()]);
 const flakes=Array.from({length:70},()=>[rnd(),rnd(),rnd()]);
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
   g.drawImage(images.station,-2.1,-2.616,4.2,4.2);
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
 function crate(o,t){
  const color=o.type==='metal'?'#ffb84e':'#57ffc1';
  if(images.field){
   shade(0,0,.69,.325);glow(0,-.146,.68,color+'55');
   prop(o.type==='metal'?4:5,1.21,.184)
  }else{
  glow(0,-.08,.82,color+'66');oval('#15253788',0,.06,.46,.21);
  cube(0,0,.39,.195,.36,'#f3dbaf','#755331','#3e3834');
  cube(0,-.24,.41,.205,.085,color,'#e3913d','#926137');
  line('#332e32',.047,-.21,.09,-.21,-.24,.19,-.45);
  line('#332e32',.047,.21,.09,.21,-.24,-.19,-.45);
  }
  const y=-.72+.055*Math.sin(t*3+o.x);
  if(o.type==='metal')poly(color,0,y-.13,.095,y,0,y+.13,-.095,y);
  else{rect(color,-.12,y-.04,.24,.08);rect(color,-.04,y-.12,.08,.24)}
 }
 function unit(e,hero,t,dir,walk,p,beam){
  const image=hero?images.scout:images.raider;
  if(image){
   const dx=p.x-e.x,dy=p.y-e.y;
   const a=hero?dir:Math.atan2((dx+dy)*.5,dx-dy);
   const row=(Math.round(Math.atan2(Math.cos(a),2*Math.sin(a))*4/Math.PI)+8)%8;
   const moving=footstep(e);
   const action=hero?!!beam:Math.hypot(dx,dy)<.94&&!BZ.atHome(p)&&t%0.52<.21;
   const cell=action?9:moving;
   shade(0,0,.57,.261);shade(.24,.09,.51,.226,'#15263d69');
   const size=2.32;
   g.drawImage(image,cell*160,row*160,160,160,-size*.5,-size*(.5+.67/3.36),size,size);
   if(!hero){
    rect('#182437',-.334,-1.53,.668,.081);rect('#ff6548',-.32,-1.518,.64*e.hp/e.max,.056)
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
 return function({p,world,level,t,beam,hit,dir,walk}){
  let w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2);
  if(w!==W||h!==H||r!==dpr){
   W=w;H=h;dpr=r;canvas.width=W*r;canvas.height=H*r;S=Math.min(W/9,H/6.8);
   fog=g.createRadialGradient(W/2,H/2,H*.19,W/2,H/2,Math.hypot(W,H)*.54);fog.addColorStop(0,'#14243200');fog.addColorStop(1,'#071628cf')
  }
  g.setTransform(r,0,0,r,0,0);rect('#172d40',0,0,W,H);
  g.save();g.translate(W/2,H*.585);g.scale(S,S);
  const X=(a,b)=>(a-p.x-b+p.y)*.72,Y=(a,b)=>(a-p.x+b-p.y)*.36;
  const n=BZ.N;
  poly('#85a4b6',X(0,0),Y(0,0),X(n,0),Y(n,0),X(n,n),Y(n,n),X(0,n),Y(0,n));
  for(let [a,b,q,j] of marks){
   let x=X(a,b),y=Y(a,b);
   if(Math.abs(x)>W/S/2+2||Math.abs(y)>H/S/2+2)continue;
   if(q>.42)oval(j>.5?'#c9ebf317':'#364f6514',x,y,q*1.18,q*.51);
   else if(q>.1)line('#c5dee053',.023,x,y,x+j*.21,y+j*.105);
   else line('#38545c99',.025,x-.06,y-.09,x,y,x+.05,y-.16)
  }
  const sky=g.createLinearGradient(-5,-3,4,4);
  sky.addColorStop(0,'#acd7eb22');sky.addColorStop(.48,'#d2f5ff37');sky.addColorStop(1,'#384c6f11');
  rect(sky,-W/S,-H/S,2*W/S,2*H/S);
  const hx=X(8,8),hy=Y(8,8);
  for(let i=0;i<40;i++){
   const a=8.5+i*.61,b=7.7+Math.sin(i*.27)*.42;
   for(let j of [-1,1])line('#38536255',.1,X(a,b+j*.34),Y(a,b+j*.34),X(a+.46,b+j*.34),Y(a+.46,b+j*.34))
  }
  oval('#2fffd22b',hx,hy,2.34,1.17);g.strokeStyle='#88ffddaa';g.lineWidth=.033;g.setLineDash([.15,.11]);g.beginPath();g.ellipse(hx,hy,2.34,1.17,0,0,tau);g.stroke();g.setLineDash([]);
  imprints(p,X,Y,t);
  const objects=[...world.walls,...world.items,...world.enemies.filter(e=>e.hp>0),p].filter(o=>Math.abs(X(o.x,o.y))<W/S/2+2&&Math.abs(Y(o.x,o.y))<H/S/2+4).sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const o of objects)if(o.kind){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   const radius=o.kind==='bunker'?1.99:o.kind==='tree'?o.h*.8:.82;
   shade(x,y,radius*1.31,radius*.66,'#172c49a4');
   g.save();g.translate(x,y);g.rotate(.37);shade(radius*.95,0,radius*1.85,radius*.46,'#182e527f');g.restore()
  }
  for(let o of objects){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   g.save();g.translate(x,y);
   if(o.kind&&Math.abs(x)<1.03&&y>0&&y<3)g.globalAlpha=.36;
   if(o.kind==='bunker')bunker(level,t);
   else if(o.kind==='tree'&&images.field)prop(Math.floor(o.x*10)%2,3.29*o.h,1.177*o.h);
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
   }else if(o.type)crate(o,t);
   else{if(o.max===5)g.scale(1.19,1.19);unit(o,o===p,t,dir,o===p?walk:BZ.dist(o,p)<7,p,beam)}
   g.restore()
  }
  if(beam){
   const bx=X(beam.x,beam.y),by=Y(beam.x,beam.y)-.51;
   const ax=Math.cos(dir),ay=Math.sin(dir),k=Math.min(.82/Math.hypot(ax,2*ay),Math.hypot(bx,by+.51)*.8);
   const mx=ax*k,my=ay*k-.68;
   line('#ffb133aa',.075,mx,my,bx,by);line('#fff9cd',.028,mx,my,bx,by);
   glow(bx,by,.63,'#ff8d3b');glow(mx,my,.55,'#fff1ad');
   for(let i=0;i<7;i++){
    let v=2.4*i+dir,u=.12+.04*i;
    line('#ffed9e',.024,bx+.08*Math.cos(v),by+.08*Math.sin(v),bx+u*Math.cos(v),by+u*Math.sin(v))
   }
  }
  impacts(beam,X,Y,t);
  g.restore();rect(fog,0,0,W,H);
  for(let [a,b,c] of flakes)oval('#ecfcff77',((a*W+t*9*c)%W),(b*H+t*(9+17*c))%H,c+ .4,c+.4);
  if(!BZ.atHome(p)){
   g.save();g.translate(W/2,H*.585);g.rotate(Math.atan2(hy,hx));g.translate(Math.min(W,H)*.19,0);
   poly('#0e3540',14,0,-9,-11,-5,0,-9,11);poly('#77ffdb',10,0,-6,-8,-2,0,-6,8);g.restore()
  }
  if(hit>0)rect('rgba(209,43,17,'+hit*.65+')',0,0,W,H)
 }
})();
