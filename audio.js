'use strict';
const Score=(()=>{
 let ctx,bus,noise,vent,wind,weatherState='clear',mode='menu',music=.55,fx=.72;
 const layers={};
 function sync(){
  if(!ctx)return;
  const now=ctx.currentTime;
  for(let name in layers){
   const value=mode==='silent'?0:name==='raid'?(mode==='danger'?.79:0):mode==='danger'?0:mode==='menu'?.81:mode==='field'?.52:.24;
   layers[name].gain.setTargetAtTime(music*value,now,mode==='danger'?.19:.37)
  }
  bus.gain.setTargetAtTime(fx,now,.025);
  if(vent)vent.gain.setTargetAtTime(mode==='bunker'?.095:0,now,.24);
  if(wind)wind.gain.setTargetAtTime((mode==='field'||mode==='danger')?(weatherState==='storm'?.20:weatherState==='fog'?.035:.014):0,now,.45)
 }
 function change(next){if(mode!==next){mode=next;sync()}}
 function weather(next){if(weatherState!==next){weatherState=next;sync()}}
 function unlock(){
  try{
   if(ctx){if(ctx.state!=='running')ctx.resume().catch(()=>{});return}
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();ctx.resume().catch(()=>{});
   bus=ctx.createGain();bus.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   if(typeof ctx.createBiquadFilter==='function'){
    // A soft low-passed ventilation loop, on the effects bus (not music).
    const fan=ctx.createBufferSource(),filter=ctx.createBiquadFilter();vent=ctx.createGain();
    fan.buffer=noise;fan.loop=true;filter.type='lowpass';filter.frequency.value=185;filter.Q.value=.8;
    vent.gain.value=0;fan.connect(filter);filter.connect(vent);vent.connect(bus);fan.start()
   }
   for(let name of ['nord','raid']){
    const g=ctx.createGain();g.gain.value=0;g.connect(ctx.destination);layers[name]=g;
    fetch('./'+name+'.mp3').then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
     const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(g);src.start();sync()
    }).catch(()=>console.warn('Tonspur fehlt',name))
   }
   if(typeof ctx.createBiquadFilter==='function'){const gust=ctx.createBufferSource(),filter=ctx.createBiquadFilter();wind=ctx.createGain();gust.buffer=noise;gust.loop=true;filter.type='lowpass';filter.frequency.value=480;filter.Q.value=.4;wind.gain.value=0;gust.connect(filter);filter.connect(wind);wind.connect(bus);gust.start()}
   sync()
  }catch{ctx=null}
 }
 function tone(start,end,duration,volume,delay=0,kind='sine'){
  const t=ctx.currentTime+delay,g=ctx.createGain();
  let src;
  if(kind==='noise'){
   src=ctx.createBufferSource();src.buffer=noise;const f=ctx.createBiquadFilter();f.type='lowpass';
   f.frequency.setValueAtTime(start,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);src.connect(f);f.connect(g)
  }else{
   src=ctx.createOscillator();src.type=kind;src.frequency.setValueAtTime(start,t);src.frequency.exponentialRampToValueAtTime(end,t+duration);src.connect(g)
  }
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  g.connect(bus);src.start(t);src.stop(t+duration+.01)
 }
 function cue(k){
  if(!ctx||!fx||ctx.state!=='running')return;
  switch(k){
   case 'radio':tone(1050,900,.095,.10,0,'triangle');tone(750,990,.12,.08,.14,'triangle');break;
   case 'scatter':tone(6800,250,.25,.68,0,'noise');tone(134,35,.30,.55);break;
   case 'precision':tone(6200,1490,.13,.43,0,'noise');tone(360,74,.24,.31,0,'triangle');break;
   case 'ionfire':tone(580,1900,.14,.26,0,'triangle');tone(1900,280,.26,.23,.055,'triangle');tone(4800,880,.19,.24,.02,'noise');break;
   case 'fire':tone(9100,380,.19,.62,0,'noise');tone(182,39,.26,.48);tone(2600,600,.13,.15,.065,'noise');break;
   case 'hit':case 'kill':tone(1320,530,.095,.16,0,'triangle');if(k==='kill')tone(470,126,.26,.21,.055);break;
   case 'hurt':tone(338,41,.36,.4);tone(1400,270,.29,.35,0,'noise');break;
   case 'warn':tone(115,266,.27,.12,0,'triangle');break;
   case 'wall':tone(2750,950,.11,.075);break;
   case 'hatch':tone(800,140,.34,.22,0,'noise');tone(160,59,.29,.12,.08,'triangle');break;
   case 'step':tone(1740,330,.167,.113,0,'noise');break;
   case 'reload':case 'ready':tone(4600,570,.146,.36,0,'noise');tone(610,199,.09,.15,k==='reload'?.236:.044,'triangle');break;
   case 'drone':tone(1190,187,.165,.18);break;
   case 'secure':case 'build':case 'supply':(k==='build'?[294,440,587,880]:[440,587,659]).forEach((f,i)=>tone(f,f,.53,.123,.083*i));break;
   default:tone(780,510,.094,.09)
  }
 }
 function setup(){
  for(const id of ['music','fx']){
   const el=document.getElementById(id);
   try{const pref=localStorage.getItem('bz.'+id);if(pref!=null&&Number.isFinite(+pref))el.value=pref}catch{}
   const update=()=>{let value=Math.max(0,Math.min(1,Number(el.value)/100));if(id==='music')music=value;else fx=value;sync()};
   el.oninput=()=>{unlock();update();try{localStorage.setItem('bz.'+id,el.value)}catch{}};
   if(el.value!=null)update()
  }
  for(const name of ['pointerdown','keydown','click'])window.addEventListener(name,unlock);
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})})
 }
 return {change,weather,cue,setup,unlock}
})();
