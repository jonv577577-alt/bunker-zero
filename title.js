'use strict';
const titleScreen=(()=>{
 const random=BZ.rng(128);
 const dust=Array.from({length:172},()=>[random(),random(),random()]);
 // Block lettering on a 6 x 9 unit grid. Each second contour punches out a counter.
 const glyph={
 B:['00 50 61 64 55 65 68 59 09','22 42 44 24','25 45 47 27'],
 U:['00 20 27 47 40 60 68 59 19 08'],
 N:['00 20 44 40 60 69 49 25 29 09'],
 K:['00 20 24 40 60 60 45 69 49 25 29 09'],
 E:['00 60 62 22 24 54 55 25 27 67 69 09'],
 R:['00 50 61 65 55 69 49 35 25 29 09','22 42 44 24'],
 Z:['00 60 62 27 67 69 09 07 42 02'],
 O:['10 50 61 68 59 19 08 01','22 42 47 27']
 };
 function word(g,txt,x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w/(txt.length*7-1),h/9);g.fillStyle=color;
  for(const letter of txt){
   g.beginPath();
   for(const contour of glyph[letter]){
    contour.split(' ').forEach(([a,b],i)=>i?g.lineTo(+a,+b):g.moveTo(+a,+b));g.closePath()
   }
   g.fill('evenodd');g.translate(7,0)
  }
  g.restore()
 }
 let lastLayout='';
 return (eng,s,started)=>{
  const {ctx:g,w,h,dpr:r,images,clock:t}=eng;
  g.save();g.setTransform(r,0,0,r,0,0);
  const tall=w<h*1.11,sceneH=tall?h*.6:h;
  const W=Math.max(w,sceneH*16/9),H=W*9/16;
  const x0=tall?w*.62-W*.703:-(W-w)*.65,y0=(sceneH-H)*.46;
  function colorBand(x1,y1,x2,y2,colors){
   const grad=g.createLinearGradient(x1,y1,x2,y2);for(let [p,c] of colors)grad.addColorStop(p,c);return grad
  }
  function fill(color,x,y,a,b){g.fillStyle=color;g.fillRect(x,y,a,b)}
  function haze(x,y,size,c){
   const d=g.createRadialGradient(x,y,0,x,y,size);d.addColorStop(0,c);d.addColorStop(1,'transparent');
   fill(d,x-size,y-size,size*2,size*2)
  }
  function txt(str,x,y,size,c,weight=700,align='left',max=w){
   g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.font=weight+' '+size+'px Arial, DejaVu Sans, sans-serif';g.fillText(str,x,y,max)
  }
  fill(colorBand(0,0,0,sceneH*.61,[[0,'#0c263f'],[.33,'#447691'],[.62,'#efac87'],[1,'#10212e']]),0,0,w,h);
  haze(x0+W*.555,y0+.329*H,.23*H,'#ffd798ed');
  for(let j=0;j<3;j++){
   g.beginPath();g.moveTo(0,sceneH*.7);
   for(let i=0;i<=64;i++){
    const peak=.20+.079*j+.048*Math.sin(i*.48+j)+.026*Math.sin(i*.98+j)+dust[i][j]*.047;
    g.lineTo(i*w/64,sceneH*peak)
   }
   g.lineTo(w,sceneH*.7);g.fillStyle=['#405d7c82','#354d68c7','#23445c'][j];g.fill()
  }
  if(images.cover)g.drawImage(images.cover,x0,y0,W,H);
  haze(x0+W*.446,y0+H*.596,H*.153,'#ff9f4a66');
  haze(x0+W*.687,y0+H*.446,H*.103,'#56f7ff40');
  haze(x0+W*.417,y0+H*.297,H*.054,'rgba(255,56,21,'+(.48+.37*Math.sin(t*4.2))+')');
  if(s.level>=2&&images.drone){
   const f=Math.floor(t*33)%8,a=H*.174,cx=x0+W*.601+Math.sin(t*.78)*.042*H,cy=y0+.227*H+Math.cos(t*2.3)*H*.014;
   g.drawImage(images.drone,192*(f%4),192*Math.floor(f/4),192,192,cx-a/2,cy-a/2,a,a)
  }
  for(const [a,b,c] of dust){
   const x=((a*w+t*(4+9*c)+12*Math.sin(t*.71+20*a))%w+w)%w;
   const y=(b*sceneH+t*(7+19*c))%sceneH;
   g.globalAlpha=.21+c*.61;g.fillStyle='#eaffff';g.beginPath();g.arc(x,y,Math.max(.6,c*c*sceneH*.0035),0,Math.PI*2);g.fill()
  }
  g.globalAlpha=1;
  if(tall)fill(colorBand(0,h*.32,0,h*.62,[[0,'#06142000'],[.71,'#061420ef'],[1,'#061420']]),0,0,w,h);
  else{
   fill(colorBand(0,0,w*.705,0,[[0,'#061420fc'],[.37,'#061420ee'],[.64,'#071829ad'],[1,'#07182900']]),0,0,w,h);
   fill(colorBand(0,h*.56,0,h,[[0,'#08132200'],[1,'#04121fee']]),0,0,w,h)
  }
  const x=tall?w*.093:Math.max(w*.079,32),wide=tall?w*.814:Math.min(w*.339,h*.733);
  const y=tall?h*.502:h*.187,lh=tall?Math.min(h*.087,w*.154):h*.141;
  const fs=Math.min(18,Math.max(10,lh*.19));
  const amber='#ffad45',white='#f2f6f4';
  const tagY=y-fs*2.26;
  for(let i=0;i<3;i++)fill(amber,x+i*fs*.55,tagY-fs*.51,fs*.28,fs);
  txt('S O L I D   X     /     N O R D W A L D',x+fs*2.21,tagY,fs,white,700,'left',wide-fs*2.21);
  word(g,'BUNKER',x,y,wide,lh,white);
  word(g,'ZERO',x,y+lh*1.1,wide*.664,lh,amber);
  const statY=y+lh*2.1+Math.max(19,lh*.47);
  txt('Bunker '+s.level+'    /    '+s.metal+' Metall    /    '+s.food+' Nahrung',x,statY,Math.max(12,fs*1.24),'#d5e4eb',600,'left',wide);
  const bh=Math.max(44,Math.min(76,tall?h*.072:h*.109)),by=Math.min(h-bh-40,statY+Math.max(20,lh*.526));
  const bw=wide-bh-9;
  fill(amber,x,by,bw,bh);fill('#ffe4ab',x,by,bw,2);
  txt(started?'FORTSETZEN':'SPIELEN',x+bh*.39,by+bh*.523,Math.min(26,bh*.35),'#091826',900,'left',bw-bh*1.32);
  const ax=x+bw-bh*.49,ay=by+bh*.5;
  g.beginPath();g.moveTo(ax-bh*.092,ay-bh*.147);g.lineTo(ax+bh*.126,ay);g.lineTo(ax-bh*.092,ay+bh*.147);g.fillStyle='#0b1d2b';g.fill();
  fill('#385163',x+bw+9,by,bh,bh);fill('#132938',x+bw+10,by+1,bh-2,bh-2);
  txt('?',x+wide-bh/2,ay+1,bh*.49,white,800,'center');
  const key=[w,h].join('/');
  if(lastLayout!==key){
   for(const [id,left,width] of [['play',x,bw],['about',x+bw+9,bh]]){
    Object.assign(document.getElementById(id).style,{top:by+'px',left:left+'px',width:width+'px',height:bh+'px'})
   }
   lastLayout=key
  }
  const bottom=Math.min(h-19,by+bh+Math.max(fs*2,23));
  txt('SOLO     /     VERSION  016',x,bottom,Math.max(10,fs*.94),'#9cb7c8',700,'left',wide);
  g.restore()
 }
})();
