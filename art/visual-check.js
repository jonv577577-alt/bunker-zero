const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),b=require('../core');
(async()=>{
 process.chdir(require('node:path').resolve(__dirname,'..'));fs.mkdirSync('build',{recursive:true});
 let canvas=createCanvas(896,414);const el={},read=f=>fs.readFileSync(f,'utf8');
 const win={BZ:b,localStorage:{getItem(){return null},setItem(){},removeItem(){}},innerWidth:896,innerHeight:414,devicePixelRatio:1,navigator:{},requestAnimationFrame(){},addEventListener(){}};
 const doc=win.document={getElementById:k=>el[k],querySelector:()=>canvas,addEventListener:win.addEventListener};
 for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g))el[id]={classList:{add(){},remove(){}},style:{},textContent:'',addEventListener(k,f){this['on'+k]=f},getBoundingClientRect(){return {width:100,height:100,left:0,top:0}},setPointerCapture(){}};
 win.window=win;const context=vm.createContext(win),run=code=>vm.runInContext(code,context);
 for(const [,name] of read('index.html').matchAll(/<script src="\.\/(.*?)"/g))run(read(name));
 const assets=Object.fromEntries(await Promise.all(fs.readdirSync('.').filter(f=>f.endsWith('.webp')).map(async f=>[f.slice(0,-5),await loadImage('./'+f)])));
 for(const [name,img] of Object.entries(assets))if(!img.width||!img.height)throw Error('Asset decode failed: '+name);
 for(const f of fs.readdirSync('items').filter(f=>f.endsWith('.webp'))){assets['items/'+f.slice(0,-5)]=await loadImage('items/'+f)}
 Object.assign(run('engine.images'),assets);
 run('engine.viewport(896,414,1);engine.go("game");renderGame()');fs.writeFileSync('build/ui-home.png',canvas.toBuffer('image/png'));
 run('p.x=21;p.y=14;renderGame()');fs.writeFileSync('build/ui-field.png',canvas.toBuffer('image/png'));
 run('p.x=43;p.y=43;renderGame()');fs.writeFileSync('build/ui-convoy.png',canvas.toBuffer('image/png'));
 run('innerWidth=667;innerHeight=375;engine.viewport(innerWidth,innerHeight,1);renderGame()');fs.writeFileSync('build/ui-small.png',canvas.toBuffer('image/png'));
 for(const id of ['ash','rift']){run('world=Regions.create(47,"'+id+'");Supply.prepare(world,47);Hardship.prepare(world,s);Living.create(world,47,s);p.x=32;p.y=20;engine.viewport(896,414,1);renderGame()');fs.writeFileSync('build/ui-'+id+'.png',canvas.toBuffer('image/png'))}
 run('world=Regions.create(47,"north");p.x=BZ.home.x;p.y=BZ.home.y;engine.go("game");engine.viewport(896,414,1);enterBunker();Object.assign(inside.player,{x:6,y:7.35});drawShelter(inside,Shelter.get(s),Fortify.get(s).core)');fs.writeFileSync('build/ui-recycler.png',canvas.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exit(1)})
