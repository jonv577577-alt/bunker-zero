'use strict';
const drawScene=(()=>{
 const canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),tau=Math.PI*2;
 let W,H,S,dpr,fog;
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
  glow(0,-.08,.82,color+'66');oval('#15253788',0,.06,.46,.21);
  cube(0,0,.39,.195,.36,'#f3dbaf','#755331','#3e3834');
  cube(0,-.24,.41,.205,.085,color,'#e3913d','#926137');
  line('#332e32',.047,-.21,.09,-.21,-.24,.19,-.45);
  line('#332e32',.047,.21,.09,.21,-.24,-.19,-.45);
  const y=-.72+.055*Math.sin(t*3+o.x);
  if(o.type==='metal')poly(color,0,y-.13,.095,y,0,y+.13,-.095,y);
  else{rect(color,-.12,y-.04,.24,.08);rect(color,-.04,y-.12,.08,.24)}
 }
 function unit(e,hero,t,dir,walk){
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
  g.save();g.translate(W/2,H*.54);g.scale(S,S);
  const X=(a,b)=>(a-p.x-b+p.y)*.72,Y=(a,b)=>(a-p.x+b-p.y)*.36;
  const n=BZ.N;
  poly('#718e9e',X(0,0),Y(0,0),X(n,0),Y(n,0),X(n,n),Y(n,n),X(0,n),Y(0,n));
  for(let [a,b,q,j] of marks){
   let x=X(a,b),y=Y(a,b);
   if(Math.abs(x)>W/S/2+2||Math.abs(y)>H/S/2+2)continue;
   if(q>.42)oval(j>.5?'#bfd8da19':'#364f6517',x,y,q*1.18,q*.51);
   else if(q>.1)line('#c5dee053',.023,x,y,x+j*.21,y+j*.105);
   else line('#38545c99',.025,x-.06,y-.09,x,y,x+.05,y-.16)
  }
  const hx=X(8,8),hy=Y(8,8);
  for(let i=0;i<40;i++){
   const a=8.5+i*.61,b=7.7+Math.sin(i*.27)*.42;
   for(let j of [-1,1])line('#38536255',.1,X(a,b+j*.34),Y(a,b+j*.34),X(a+.46,b+j*.34),Y(a+.46,b+j*.34))
  }
  oval('#2fffd22b',hx,hy,2.34,1.17);g.strokeStyle='#88ffddaa';g.lineWidth=.033;g.setLineDash([.15,.11]);g.beginPath();g.ellipse(hx,hy,2.34,1.17,0,0,tau);g.stroke();g.setLineDash([]);
  const objects=[...world.walls,...world.items,...world.enemies.filter(e=>e.hp>0),p].filter(o=>Math.abs(X(o.x,o.y))<W/S/2+2&&Math.abs(Y(o.x,o.y))<H/S/2+4).sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const o of objects)if(o.kind){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   poly('#142c4442',x-.44,y,x+.3,y-.14,x+1.78,y+.58,x+1.29,y+.82)
  }
  for(let o of objects){
   const x=X(o.x,o.y),y=Y(o.x,o.y);
   g.save();g.translate(x,y);
   if(o.kind&&Math.abs(x)<1.03&&y>0&&y<3)g.globalAlpha=.36;
   if(o.kind==='bunker')bunker(level,t);
   else if(o.kind==='tree')tree(o.h);
   else if(o.kind==='ruin'){
    cube(0,0,.62,.31,o.h,'#d3e6eb','#435866','#2f4755');
    for(let i=0;i<3;i++)line('#c8a167',.071,-.56+i*.15,-o.h+.25+i*.069,-.44+i*.15,-o.h+.16+i*.069)
   }else if(o.kind==='rock'){
    poly('#354c61',-.66,0,-.42,-.56,.25,-.68,.61,-.23,.49,.11,0,.28);
    poly('#526b7a',-.66,0,-.42,-.56,.11,-.32,0,.28);
    poly('#bdd2da',-.56,-.32,-.36,-.63,.2,-.75,.55,-.39,.12,-.25,-.25,-.42)
   }else if(o.type)crate(o,t);
   else{if(o.max===5)g.scale(1.19,1.19);unit(o,o===p,t,dir,o===p?walk:BZ.dist(o,p)<7)}
   g.restore()
  }
  if(beam){
   const bx=X(beam.x,beam.y),by=Y(beam.x,beam.y)-.51;
   line('#fff0ac',.039,0,-.5,bx,by);glow(bx,by,.76,'#ff9c44');glow(Math.cos(dir)*.8,Math.sin(dir)*.8-.48,.53,'#fff1ad')
  }
  g.restore();rect(fog,0,0,W,H);
  for(let [a,b,c] of flakes)oval('#ecfcff77',((a*W+t*9*c)%W),(b*H+t*(9+17*c))%H,c+ .4,c+.4);
  if(!BZ.atHome(p)){
   g.save();g.translate(W/2,H*.54);g.rotate(Math.atan2(hy,hx));g.translate(Math.min(W,H)*.19,0);
   poly('#0e3540',14,0,-9,-11,-5,0,-9,11);poly('#77ffdb',10,0,-6,-8,-2,0,-6,8);g.restore()
  }
  if(hit>0)rect('rgba(209,43,17,'+hit*.65+')',0,0,W,H)
 }
})();
