'use strict';
// BUNKER ZERO's browser runtime. No third-party game loop, renderer or physics library.
(function(root){
 class Engine {
  constructor({canvas,hz=60,onChange=()=>{}}){
   this.canvas=canvas;
   this.ctx=canvas.getContext('2d');
   this.step=1/hz;
   this.scenes=new Map();
   this.onChange=onChange;
   this.images=Object.create(null);
   this.clock=0;this.running=false;this.resetTime();
   this.loop=ms=>{if(!this.running)return;this.frame(ms);requestAnimationFrame(this.loop)}
  }
  resetTime(){this.last=null;this.acc=0;this.drawAt=-Infinity}
  register(id,scene){this.scenes.set(id,scene);return this}
  go(id){
   if(!this.scenes.has(id))throw Error('Unknown scene '+id);
   if(this.id===id)return;
   this.active?.exit?.();this.id=id;this.active=this.scenes.get(id);
   this.resetTime();this.onChange(id);this.active.enter?.()
  }
  start(id){this.go(id);if(!this.running){this.running=true;requestAnimationFrame(this.loop)}}
  stop(){this.running=false;this.resetTime()}
  load(names){
   if(typeof Image==='undefined')return;
   for(const name of names){
    const img=new Image();
    img.onload=()=>{this.images[name]=img;this.drawAt=-Infinity};
    img.src='./'+name+'.webp'
   }
  }
  viewport(width,height,density){
   // Limit backing-store memory on high-density mobile screens.
   let w=Math.max(1,width),h=Math.max(1,height),d=Math.min(density||1,2,Math.sqrt(3900000/(w*h)));
   if(this.w!==w||this.h!==h||this.dpr!==d){
    this.w=w;this.h=h;this.dpr=d;
    this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);
    this.drawAt=-Infinity;this.active?.resize?.(w,h)
   }
  }
  frame(ms){
   if(!this.active)return;
   if(typeof document!=='undefined'&&document.hidden){this.resetTime();return}
   if(typeof innerWidth!=='undefined')this.viewport(innerWidth,innerHeight,devicePixelRatio);
   const dt=this.last===null?0:Math.max(0,Math.min(.1,(ms-this.last)/1000));
   this.last=ms;this.clock+=dt;
   const scene=this.active;
   if(scene.update){
    this.acc+=dt;
    while(this.acc+1e-10>=this.step){
     this.acc-=this.step;scene.update(this.step);
     if(scene!==this.active)return
    }
   }
   if(scene.fps&&ms-this.drawAt<1000/scene.fps-.5)return;
   this.drawAt=ms;
   scene.draw?.(this,Math.max(0,this.acc/this.step))
  }
 }
 if(typeof module!=='undefined')module.exports=Engine;else root.BZEngine=Engine
})(globalThis);
