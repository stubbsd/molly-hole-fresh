// 3D test build at /3d/: clear-all 10×3, resume, sizes, isolation from live v12.
const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs'),path=require('path');
const URL=process.env.URL||'http://127.0.0.1:8943/3d/';
const ROOT=process.env.ROOT||'http://127.0.0.1:8943/';
const OUT=path.join(__dirname,'../proof/3d')+path.sep;
fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
const SEEDS=[4242,7,99];
const SK3='mollyHole3d1',RK3='mollyHole3d1Run';
const SK2='mollyHoleFresh1',RK2='mollyHoleFresh1Run';
const sizes=[[1024,768],[1080,810],[1180,820],[820,1180],[1366,1024],[1024,1366]];
function slug(n){return ['town','space','magical','undersea','dino','sweet','jungle','north','farm','fair'][n];}

async function stats(pg){return pg.evaluate(()=>{const P=__mh.PERF,n=Math.min(P.n,1200),dt=[],cpu=[];for(let i=0;i<n;i++){dt.push(P.dt[i]);cpu.push(P.cpu[i]);}
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);const q=(a,f)=>a.length?a[Math.min(a.length-1,(a.length*f)|0)]:0;
 return {frames:n,dtP50:+q(dt,.5).toFixed(2),dtP99:+q(dt,.99).toFixed(2),dtMax:+(dt[n-1]||0).toFixed(2),over20ms:dt.filter(v=>v>20).length,cpuP50:+q(cpu,.5).toFixed(2),cpuP99:+q(cpu,.99).toFixed(2),cpuMax:+(cpu[n-1]||0).toFixed(2)};});}

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader-webgl']});
 const res={levels:{},errors:[],resume:{},sizes:{},timing:{},map:{},isolation:{},root:{},sw:{}};
 const pg=await b.newPage();
 pg.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load',timeout:60000});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);

 const meta=await pg.evaluate(()=>({nlev:__mh.NLEV,mp:__mh.MP.length,worlds:[0,1,2,3,4,5,6,7,8,9].map(n=>__mh.worldOf(n)),state:__mh.state,sk:null}));
 const keys=await pg.evaluate((a,b)=>{const o={};for(let i=0;i<localStorage.length;i++)o[localStorage.key(i)]=1;return Object.keys(o);});
 console.log('meta',JSON.stringify(meta),'ls',keys);
 if(meta.nlev!==10||meta.mp!==10)res.errors.push('expected 10 levels/stops, got '+JSON.stringify(meta));

 await sleep(200);
 await pg.screenshot({path:OUT+'map-10.png'});
 res.map={stops:meta.mp,shot:'map-10.png'};

 for(const seed of SEEDS){
  res.levels[seed]=[];
  // fresh progress each seed so r0 starts at 30, but rw from earlier seeds in same page would carry — reset P between seeds
  await pg.evaluate(()=>localStorage.clear());
  await pg.reload({waitUntil:'load'});
  await sleep(400);
  for(let n=0;n<10;n++){
   const row=await pg.evaluate((n,seed)=>{
    __mh.start(n,seed);
    const ents=__mh.E.slice(0,__mh.NE);
    const holeOnRoad=__mh.onRoad(__mh.hole.x,__mh.hole.y,(__mh.hole.r||30)+40);
    const s=__mh.summary();
    const roam=ents.filter(e=>e.mv===3).length,path=ents.filter(e=>e.mv===1).length,lights=ents.filter(e=>e.kind==='light').length;
    const kinds=__mh.PATHS.map(P=>P.kind);
    const nomesh=ents.filter(e=>!e.mesh).length;
    const r0=__mh.hole.r;
    const clr=__mh.clear();
    if(__mh.L.left<=0&&!__mh.L.done)__mh.finish();
    return {n,world:__mh.L.w,NE:s.count,minS:Math.min(...ents.map(e=>e.s)),maxS:s.maxS,landmarks:s.landmarks,large:s.large,kindsCount:s.kinds,roam,path,lights,pathKinds:kinds,holeOnRoad,nomesh,cleared:clr,r0,tg:s.holeCanGrowTo,stars:__mh.P.stars.slice(),rw:__mh.P.rw.slice(),worldDone:__mh.L.worldDone,state:__mh.state,par:__mh.L.par};
   },n,seed);
   if(row.world!==n)res.errors.push(`world mismatch L${n+1} got ${row.world}`);
   if(row.NE<80||row.NE>100)res.errors.push(`count L${n+1} seed ${seed} NE=${row.NE} outside 80-100`);
   if(row.landmarks<8)res.errors.push(`landmarks L${n+1} seed ${seed} = ${row.landmarks}`);
   if(!row.cleared||row.cleared.stuck||row.cleared.left>0)res.errors.push(`clear-all fail L${n+1} seed ${seed} ${JSON.stringify(row.cleared)}`);
   if(row.cleared&&row.cleared.r>190)res.errors.push(`over cap L${n+1}`);
   if(row.nomesh)res.errors.push(`missing meshes L${n+1} ${row.nomesh}`);
   if(row.holeOnRoad)res.errors.push(`hole on road L${n+1} seed ${seed}`);
   if(!row.worldDone)res.errors.push(`worldDone not set L${n+1}`);
   if(!row.rw[n])res.errors.push(`reward not granted L${n+1}`);
   if(!(row.stars[n]>0))res.errors.push(`stars not set L${n+1}`);
   if(n===0&&row.lights<1)res.errors.push('Town missing traffic lights');
   if(n===0&&row.pathKinds.some(k=>k!=='road'))res.errors.push('Town paths should be road');
   if(n>0&&row.pathKinds.some(k=>k!=='track'))res.errors.push(`L${n+1} paths should be track`);
   res.levels[seed].push({n,name:WN[n],NE:row.NE,landmarks:row.landmarks,maxS:row.maxS,tg:row.tg,roam:row.roam,path:row.path,lights:row.lights,r0:row.r0,finalR:row.cleared&&row.cleared.r,cleared:!row.cleared.stuck});
   console.log('SEED',seed,'L'+(n+1),WN[n],'NE',row.NE,'land',row.landmarks,'maxS',row.maxS,'finalR',row.cleared&&row.cleared.r);
   if(seed===4242){
    // recapture start still: rebuild and shoot before clear — already eaten. shoot after restart
   }
  }
 }

 // stills: fresh page, start each world, screenshot, do not clear
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 await pg.screenshot({path:OUT+'map-10.png'});
 for(let n=0;n<10;n++){
  await pg.evaluate(n=>{__mh.start(n,4242);},n);
  await sleep(250);
  await pg.screenshot({path:OUT+slug(n)+'.png'});
  console.log('still',slug(n));
 }
 // globe after finishing only Town
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 await pg.evaluate(()=>{__mh.start(0,4242);__mh.clear();if(__mh.L.left<=0&&!__mh.L.done)__mh.finish();});
 await sleep(200);
 // go to globe
 const st=await pg.evaluate(()=>__mh.state);
 // state should be win; drive to globe by calling the same branch — click isn't needed if we set state... we didn't expose setState. Click the home/next? After win, worldDone is set. We'll evaluate a click on logical play? Easier: start from win and dispatch.
 // Use the UI: after win, the next button is at 600,520 logical. We'll poke via evaluate of going through...
 await pg.evaluate(()=>{
  // reproduce win→globe without a private setter: click path is if worldDone then afterRw and state=globe
  // walk a hidden hook
  const ev=new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0});
 });
 // compute screen pos of next button (600,520) in letterbox 1180x820
 const u=Math.min(1180/1024,820/768);
 const ox=(1180-1024*u)/2, oy=(820-768*u)/2;
 await pg.mouse.click(ox+600*u, oy+520*u);
 await sleep(400);
 const st2=await pg.evaluate(()=>__mh.state);
 console.log('after win click state',st,st2);
 await pg.screenshot({path:OUT+'globe.png'});
 if(st2==='reward'||st2==='globe'){
  if(st2==='globe'){await sleep(200);await pg.mouse.click(ox+930*u,oy+700*u);await sleep(400);}
  await pg.screenshot({path:OUT+'reward-town.png'});
 }

 // resume: start Magical, eat a few, save, reload, should be pause with leftover
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 const before=await pg.evaluate(()=>{
  __mh.start(2,4242);
  const total=__mh.NE;
  __mh.clear(total-8); // leave 8
  __mh.save();
  return {left:__mh.L.left,n:__mh.L.n,seed:__mh.L.seed,keys:Object.keys(localStorage)};
 });
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 const after=await pg.evaluate(()=>({state:__mh.state,left:__mh.L.left,n:__mh.L.n,seed:__mh.L.seed,keys:Object.keys(localStorage)}));
 res.resume={before,after};
 console.log('resume',JSON.stringify(res.resume));
 if(after.state!=='pause')res.errors.push('resume state '+after.state);
 if(after.n!==2)res.errors.push('resume world '+after.n);
 if(after.left!==before.left)res.errors.push('resume left '+after.left+' != '+before.left);
 if((after.keys||[]).some(k=>k==='mollyHoleFresh1'||k==='mollyHoleFresh1Run'))res.errors.push('3D wrote live 2D keys '+after.keys);

 // isolation: 3D keys only
 const iso=await pg.evaluate((sk2,rk2,sk3,rk3)=>{
  return {all:Object.keys(localStorage),has2d:!!localStorage.getItem(sk2)||!!localStorage.getItem(rk2),has3d:!!localStorage.getItem(sk3)};
 },SK2,RK2,SK3,RK3);
 res.isolation=iso;
 if(iso.has2d)res.errors.push('3D page touched 2D keys');
 if(!iso.has3d)res.errors.push('3D save missing');

 // 6 iPad sizes + timing (Town + Fair) — software GL is not device fps
 for(const [W,H] of sizes){
  await pg.setViewport({width:W,height:H,deviceScaleFactor:2});
  await pg.evaluate(()=>{__mh.start(0,4242);__mh.PERF.n=0;__mh.PERF.i=0;});
  await sleep(1200);
  const stt=await stats(pg);
  stt.note='headless software WebGL; not an iPad figure';
  res.sizes[W+'x'+H]=stt;
  await pg.screenshot({path:OUT+'size-'+W+'x'+H+'.png'});
  console.log('SIZE',W,H,JSON.stringify(stt));
 }
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 for(const lv of [0,9]){
  await pg.evaluate(n=>{__mh.start(n,4242);__mh.PERF.n=0;__mh.PERF.i=0;},lv);
  await sleep(2000);
  const stt=await stats(pg);
  stt.note='headless software WebGL; not an iPad figure';
  res.timing['1180x820-L'+(lv+1)]=stt;
  console.log('TIME L'+(lv+1),JSON.stringify(stt));
 }

 // live root (v12) still works and uses its own keys
 const rg=await b.newPage();
 rg.on('pageerror',e=>{console.log('ROOTERR',e.message);res.errors.push('root '+e.message);});
 await rg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await rg.goto(ROOT,{waitUntil:'load',timeout:60000});
 await rg.evaluate(()=>localStorage.clear());
 await rg.reload({waitUntil:'load'});
 await sleep(400);
 const root=await rg.evaluate(()=>{
  const ok=!!window.__mh;
  if(!ok)return {ok:false};
  __mh.start(0,4242);
  return {ok:true,nlev:__mh.NLEV,NE:__mh.NE,state:__mh.state,title:document.title,keys:Object.keys(localStorage)};
 });
 const swTxt=await rg.evaluate(async()=>fetch('sw.js',{cache:'no-cache'}).then(r=>r.text()));
 res.root=root;
 res.sw.rootHasSkip=swTxt.includes("indexOf('/3d/')")||swTxt.includes('/3d/');
 res.sw.rootCache=(swTxt.match(/CACHE='([^']+)'/)||[])[1];
 res.sw.rootPreserves3dCache=swTxt.includes('molly-hole-3d');
 console.log('root',JSON.stringify(root),'sw',JSON.stringify(res.sw));
 if(!root.ok)res.errors.push('root game failed to load');
 if(root.nlev!==10)res.errors.push('root nlev '+root.nlev);
 if(root.NE<90)res.errors.push('root Town count looks wrong '+root.NE);
 if((root.keys||[]).some(k=>k.indexOf('mollyHole3d')===0))res.errors.push('root wrote 3D keys');
 if(!res.sw.rootHasSkip)res.errors.push('root sw.js does not skip /3d/');
 if(!res.sw.rootPreserves3dCache)res.errors.push('root sw activate may delete 3D cache');
 const d3=await rg.evaluate(async()=>fetch('3d/index.html',{cache:'no-cache'}).then(r=>r.text()));
 if(d3.indexOf('Molly Hole 3D')===-1)res.errors.push('root origin did not serve 3d/index.html');
 // confirm 3d sw
 const sw3=await rg.evaluate(async()=>fetch('3d/sw.js',{cache:'no-cache'}).then(r=>r.text()));
 res.sw.d3Cache=(sw3.match(/CACHE='([^']+)'/)||[])[1];
 if(res.sw.d3Cache!=='molly-hole-3d-v1')res.errors.push('3d cache name '+res.sw.d3Cache);
 await rg.screenshot({path:OUT+'root-still-ok.png'});
 await rg.close();

 fs.writeFileSync(OUT+'results.json',JSON.stringify(res,null,2));
 console.log('ERRORS',res.errors.length,res.errors);
 await b.close();
 process.exit(res.errors.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
