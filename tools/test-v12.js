// v12: one level per world (10 levels). clear-all 10×3 seeds, migration, resume, iPad sizes, timing, stills.
const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs'),path=require('path');
const URL=process.env.URL||'http://127.0.0.1:8931/';
const OUT=path.join(__dirname,'../proof/v12')+path.sep;
fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
const SEEDS=[4242,7,99];
const SK='mollyHoleFresh1',RK='mollyHoleFresh1Run';
const sizes=[[1024,768],[1080,810],[1180,820],[820,1180],[1366,1024],[1024,1366]];

async function stats(pg){return pg.evaluate(()=>{const P=__mh.PERF,n=Math.min(P.n,1200),dt=[],cpu=[];for(let i=0;i<n;i++){dt.push(P.dt[i]);cpu.push(P.cpu[i]);}
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);const q=(a,f)=>a.length?a[Math.min(a.length-1,(a.length*f)|0)]:0;
 return {frames:n,dtP50:+q(dt,.5).toFixed(2),dtP99:+q(dt,.99).toFixed(2),dtMax:+(dt[n-1]||0).toFixed(2),over20ms:dt.filter(v=>v>20).length,cpuP50:+q(cpu,.5).toFixed(2),cpuP99:+q(cpu,.99).toFixed(2),cpuMax:+(cpu[n-1]||0).toFixed(2)};});}

function slug(n){return ['town','space','magical','undersea','dino','sweet','jungle','north','farm','fair'][n];}

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const res={levels:{},errors:[],migration:{},resume:{},sizes:{},timing:{},map:{}};
 const pg=await b.newPage();
 pg.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);

 const meta=await pg.evaluate(()=>({nlev:__mh.NLEV,mp:__mh.MP.length,worlds:[0,1,2,3,4,5,6,7,8,9].map(n=>__mh.worldOf(n)),state:__mh.state}));
 console.log('meta',JSON.stringify(meta));
 if(meta.nlev!==10||meta.mp!==10)res.errors.push('expected 10 levels/stops, got '+JSON.stringify(meta));
 if(meta.worlds.join()!=='0,1,2,3,4,5,6,7,8,9')res.errors.push('worldOf '+meta.worlds);

 // --- 10-stop map still ---
 await pg.evaluate(()=>{/* stay on map */});
 await sleep(200);
 await pg.screenshot({path:OUT+'map-10.png'});
 res.map={stops:meta.mp,shot:'map-10.png'};

 // --- clear-all 10 levels x 3 seeds + coverage + stills (seed 4242) ---
 for(const seed of SEEDS){
  res.levels[seed]=[];
  for(let n=0;n<10;n++){
   const row=await pg.evaluate((n,seed)=>{
    __mh.start(n,seed);
    const E=__mh.E,NE=__mh.NE,L=__mh.L,hole=__mh.hole,ITEMS=null;
    const ents=E.slice(0,NE);
    const types={};const itemIds=new Set();let minS=1e9,maxS=0,scMin=1e9,scMax=0,sumS=0,ss=[];
    for(const e of ents){
     const k=e.t===7?('item:'+e.v2):e.t===0?'person':e.t===1?'bin':e.t===2?'bench':e.t===3?'tree':e.t===4?'car':e.t===5?'bus':e.t===6?'house':e.t===8?'light':'t'+e.t;
     types[k]=(types[k]||0)+1;
     if(e.t===7)itemIds.add(e.v2);
     minS=Math.min(minS,e.s);maxS=Math.max(maxS,e.s);const sc=e.sc||1;scMin=Math.min(scMin,sc);scMax=Math.max(scMax,sc);
     sumS+=e.s;ss.push(e.s);
    }
    ss.sort((a,b)=>a-b);
    const medS=ss[ss.length>>1];
    const roam=ents.filter(e=>e.mv===3).length,path=ents.filter(e=>e.mv===1).length,lights=ents.filter(e=>e.t===8).length;
    const kinds=__mh.PATHS.map(P=>P.kind);
    const holeOnRoad=__mh.onRoad(hole.x,hole.y,(hole.r||30)+40);
    const nospr=ents.filter(e=>!e.spr).length;
    const clr=__mh.clear();
    const after={left:__mh.L.left,allEaten:__mh.L.left===0,finalR:+__mh.hole.rt.toFixed(1),r0:hole.r,maxR:190};
    if(__mh.L.left<=0&&!__mh.L.done)__mh.finish();
    return {n,world:__mh.L.w,NE,minS,medS,maxS,scMin:+scMin.toFixed(2),scMax:+scMax.toFixed(2),types,itemIds:[...itemIds],roam,path,lights,kinds,holeOnRoad,nospr,cleared:clr,after,stars:__mh.P.stars.slice(),rw:__mh.P.rw.slice(),worldDone:__mh.L.worldDone,state:__mh.state,par:__mh.L.par,tg:__mh.L.tg,maxS2:__mh.L.maxS,r0start:__mh.L.n};
   },n,seed);
   // coverage + bounds in node
   if(row.world!==n)res.errors.push(`world mismatch L${n+1} got ${row.world}`);
   if(row.NE<90||row.NE>135)res.errors.push(`count L${n+1} seed ${seed} NE=${row.NE} outside 90-135`);
   if(!row.after.allEaten||row.cleared.stuck||row.cleared.left>0)res.errors.push(`clear-all fail L${n+1} seed ${seed} ${JSON.stringify(row.cleared)}`);
   if(row.after.finalR>190)res.errors.push(`over cap L${n+1}`);
   if(row.nospr)res.errors.push(`missing sprites L${n+1} ${row.nospr}`);
   if(row.holeOnRoad)res.errors.push(`hole on road L${n+1} seed ${seed}`);
   if(!row.worldDone)res.errors.push(`worldDone not set L${n+1}`);
   if(!row.rw[n])res.errors.push(`reward not granted L${n+1}`);
   if(!(row.stars[n]>0))res.errors.push(`stars not set L${n+1}`);
   if(n===0&&row.lights<1)res.errors.push('Town missing traffic lights');
   if(n===0&&row.kinds.some(k=>k!=='road'))res.errors.push('Town paths should be road');
   if(n>0&&row.kinds.some(k=>k!=='track'))res.errors.push(`L${n+1} paths should be track`);
   // keep a compact row
   const slim={n,world:row.world,NE:row.NE,minS:row.minS,medS:row.medS,maxS:row.maxS,scMin:row.scMin,scMax:row.scMax,roam:row.roam,path:row.path,lights:row.lights,finalR:row.after.finalR,par:row.par,tg:row.tg,itemN:row.itemIds.length,worldDone:row.worldDone};
   res.levels[seed].push(slim);
   console.log('CLEAR',seed,'L'+(n+1),WN[n],'NE',row.NE,'maxS',row.maxS,'sc',row.scMin+'-'+row.scMax,'finalR',row.after.finalR,'par',row.par);

   if(seed===4242){
    // still: rebuild (clear/finish changed state) and crop from a readable camera
    await pg.evaluate((n,seed)=>{
     __mh.start(n,seed);
     __mh.speed=0;
     __mh.tick(Math.round(2.5*120));
     // park near the middle, slightly towards a dense patch
     const hx=980,hy=700;__mh.hole.x=hx;__mh.hole.y=hy;
     __mh.speed=1;
    },n,seed);
    await sleep(80);
    await pg.screenshot({path:OUT+slug(n)+'-level'+(n+1)+'.png'});
   }
  }
 }

 // type coverage at seed 4242: every catalog item of the world should appear
 const cov=await pg.evaluate(()=>{
  function catalog(n){
   // rebuild items list from live ITEMS via starting and reading
   return {};
  }
  const out=[];
  for(let n=0;n<10;n++){
   __mh.start(n,4242);
   const E=__mh.E,NE=__mh.NE;
   const present=new Set();
   for(let i=0;i<NE;i++){const e=E[i];if(e.t===7)present.add(e.v2);}
   out.push({n,ids:[...present].sort((a,b)=>a-b)});
  }
  return out;
 });
 // We also need the expected ids per world. Pull ITEMS from the page.
 const expected=await pg.evaluate(()=>{
  // ITEMS is not on __mh; recover from spawned unique set after forcing all? Instead parse by starting and also exposing via a temp walk is hard.
  // Use Function toString of start? Skip — we'll compare counts of unique themed items vs a known minimum.
  const mins={0:22+2+5+6+6+2,1:14,2:17,3:23,4:11,5:11,6:11,7:11,8:12,9:12}; // unique item-type floors (town includes static+vans+em+animals+farm+edge)
  return mins;
 });
 // Recompute unique item counts and town specials more carefully
 const cov2=await pg.evaluate(()=>{
  const rows=[];
  for(let n=0;n<10;n++){
   __mh.start(n,4242);
   const E=__mh.E,NE=__mh.NE;
   const ids=new Set();const flags={person:0,bin:0,bench:0,tree:0,car:0,bus:0,house:0,light:0,roam:0,path:0};
   for(let i=0;i<NE;i++){const e=E[i];if(e.t===7)ids.add(e.v2);if(e.t===0)flags.person++;if(e.t===1)flags.bin++;if(e.t===2)flags.bench++;if(e.t===3)flags.tree++;if(e.t===4)flags.car++;if(e.t===5)flags.bus++;if(e.t===6)flags.house++;if(e.t===8)flags.light++;if(e.mv===3)flags.roam++;if(e.mv===1)flags.path++;}
   rows.push({n,uniqueItems:ids.size,flags,ids:[...ids]});
  }
  return rows;
 });
 res.coverage=cov2;
 for(const row of cov2){
  const min=[null,14,17,23,11,11,11,11,12,12][row.n];
  if(row.n===0){
   const f=row.flags;
   if(!(f.person&&f.bin&&f.bench&&f.tree&&f.car&&f.bus&&f.house&&f.light))res.errors.push('Town missing a base type '+JSON.stringify(f));
   if(row.uniqueItems<40)res.errors.push('Town unique items low '+row.uniqueItems+' (expect ~43+fill dups, but unique should cover catalog)');
  }else if(row.uniqueItems<min){
   res.errors.push(`L${row.n+1} unique themed items ${row.uniqueItems} < catalog ${min}`);
  }
  console.log('COV',WN[row.n],'unique',row.uniqueItems,'flags',JSON.stringify(row.flags));
 }

 // --- migration (fresh page so pagehide cannot write the unlocked run back over the fixture) ---
 async function migrateCase(name, save, run){
  const p2=await b.newPage();
  p2.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
  await p2.setViewport({width:1180,height:820,deviceScaleFactor:2});
  await p2.evaluateOnNewDocument((SK,RK,save,run)=>{
   localStorage.clear();
   if(save)localStorage.setItem(SK,JSON.stringify(save));
   if(run)localStorage.setItem(RK,JSON.stringify(run));
  },SK,RK,save,run);
  await p2.goto(URL,{waitUntil:'load'});
  await sleep(250);
  const got=await p2.evaluate((SK,RK)=>({
   state:__mh.state,P:JSON.parse(JSON.stringify(__mh.P)),
   run:localStorage.getItem(RK),
   raw:JSON.parse(localStorage.getItem(SK)||'null')
  }),SK,RK);
  await p2.close();
  return got;
 }

 // 1) all 26 complete, coins + a bought skin + all rewards
 {
  const stars=new Array(26).fill(3);
  const owned=[1,1,0,0,0,0,0,0,1,1,1,1,1,1];
  const rw=new Array(10).fill(1);
  const got=await migrateCase('all26',{coins:1234,stars,skin:2,owned:[1,0,1,0,0,0,0,0,0,0,0,0,0,0],gift:0,rw},null);
  // skin 2 may get reset if owned[2] was 0 — we set owned[2]=1 via the array... wait I passed owned with [1,0,1,...] so skin 2 is owned. But I wrote owned:[1,0,1,...] and skin:2. Good.
  const ok=got.P.v>=12&&got.P.stars.length===10&&got.P.stars.every(s=>s===3)&&got.P.coins===1234&&got.P.rw.every(Boolean)&&got.P.skin===2;
  if(!ok)res.errors.push('mig all26 '+JSON.stringify({stars:got.P.stars,coins:got.P.coins,rw:got.P.rw,v:got.P.v,skin:got.P.skin}));
  res.migration.all26={stars:got.P.stars,coins:got.P.coins,rw:got.P.rw,v:got.P.v,skin:got.P.skin,state:got.state,ok};
  console.log('MIG all26',JSON.stringify(res.migration.all26));
 }

 // 2) Town 1-4 only (not 5): Town not done, coins kept
 {
  const stars=new Array(26).fill(0);for(let i=0;i<4;i++)stars[i]=2;
  const got=await migrateCase('townPartial',{coins:50,stars,skin:0,owned:[1,0,0,0,0,0,0,0],gift:0,rw:[0,0,0,0,0,0,0,0,0,0]},null);
  const ok=got.P.stars[0]===0&&got.P.coins===50&&got.P.rw[0]===0&&got.P.stars.length===10;
  if(!ok)res.errors.push('mig townPartial '+JSON.stringify(got.P));
  res.migration.townPartial={stars:got.P.stars,coins:got.P.coins,rw0:got.P.rw[0],ok};
  console.log('MIG townPartial',JSON.stringify(res.migration.townPartial));
 }

 // 3) Town all 5 + Space 1-2: Town done, Space not, Space unlocked (stars[0]>0)
 {
  const stars=new Array(26).fill(0);for(let i=0;i<5;i++)stars[i]=3;stars[5]=2;stars[6]=1;
  const got=await migrateCase('townDoneSpacePartial',{coins:88,stars,skin:0,owned:[1,0,0,0,0,0,0,0],gift:0,rw:[0,0,0,0,0,0,0,0,0,0]},null);
  const ok=got.P.stars[0]===3&&got.P.stars[1]===0&&got.P.rw[0]===1&&got.P.coins===88;
  if(!ok)res.errors.push('mig townDoneSpacePartial '+JSON.stringify({stars:got.P.stars,rw:got.P.rw,coins:got.P.coins}));
  res.migration.townDoneSpacePartial={stars:got.P.stars,rw:got.P.rw,coins:got.P.coins,ok};
  console.log('MIG townDoneSpacePartial',JSON.stringify(res.migration.townDoneSpacePartial));
 }

 // 4) mid-run on old level 7 is dropped, coins kept, land on map
 {
  const stars=new Array(26).fill(0);for(let i=0;i<5;i++)stars[i]=3;
  const got=await migrateCase('oldRun',{coins:777,stars,skin:0,owned:[1,0,0,0,0,0,0,0],gift:0,rw:[1,0,0,0,0,0,0,0,0,0]},{n:7,t:12,x:400,y:400,r:40,e:9,d:'1'.repeat(200),s:4242});
  const ok=got.state==='map'&&got.run===null&&got.P.coins===777&&got.P.stars[0]===3;
  if(!ok)res.errors.push('mig oldRun '+JSON.stringify({state:got.state,run:got.run,coins:got.P.coins,stars:got.P.stars}));
  res.migration.oldRun={state:got.state,runCleared:got.run===null,coins:got.P.coins,stars0:got.P.stars[0],ok};
  console.log('MIG oldRun',JSON.stringify(res.migration.oldRun));
 }

 // 5) already v12 save + mid-run resumes
 {
  await pg.evaluate((SK,RK)=>{
   localStorage.clear();
   localStorage.setItem(SK,JSON.stringify({coins:10,stars:[0,0,0,0,0,0,0,0,0,0],skin:0,owned:[1,0,0,0,0,0,0,0,0,0,0,0,0,0],gift:0,rw:[0,0,0,0,0,0,0,0,0,0],v:12}));
  },SK,RK);
  await pg.reload({waitUntil:'load'});
  await sleep(250);
  const saved=await pg.evaluate(()=>{
   __mh.start(2,4242);
   const left0=__mh.L.left,NE=__mh.NE;
   const ate=__mh.clear(NE-8); // leave 8
   __mh.save();
   return {left:__mh.L.left,n:__mh.L.n,seed:__mh.L.seed,r:+__mh.hole.rt.toFixed(1),NE};
  });
  await pg.reload({waitUntil:'load'});
  await sleep(250);
  const resumed=await pg.evaluate(()=>({state:__mh.state,n:__mh.L.n,seed:__mh.L.seed,left:__mh.L.left,r:+__mh.hole.rt.toFixed(1),NE:__mh.NE,v:__mh.P.v,starsLen:__mh.P.stars.length}));
  const ok=resumed.state==='pause'&&resumed.n===2&&resumed.seed===4242&&resumed.left===saved.left&&resumed.starsLen===10;
  if(!ok)res.errors.push('resume v12 '+JSON.stringify({saved,resumed}));
  res.resume={saved,resumed,ok};
  console.log('RESUME',JSON.stringify(res.resume));
 }

 // --- 6 iPad sizes + timing ---
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(300);
 for(const [W,H] of sizes){
  await pg.setViewport({width:W,height:H,deviceScaleFactor:2});
  for(const lv of [0,4]){
   await pg.evaluate(n=>{__mh.start(n,4242);__mh.speed=1;__mh.PERF.n=0;__mh.PERF.i=0;},lv);
   await sleep(2500);
   const st=await stats(pg);
   const key=W+'x'+H+'-L'+(lv+1);
   res.sizes[key]=st;
   console.log('SIZE',key,JSON.stringify(st));
   if(lv===0)await pg.screenshot({path:OUT+`size-${W}x${H}-town.png`});
   if(st.cpuP50>10||st.dtP50>20)res.errors.push('slow '+key+' '+JSON.stringify(st));
  }
 }
 res.timing=res.sizes['1180x820-L1'];

 // globe still after winning town
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.evaluate(()=>{
  localStorage.clear();
 });
 await pg.reload({waitUntil:'load'});
 await sleep(300);
 await pg.evaluate(()=>{
  __mh.start(0,4242);
  __mh.clear();
  if(__mh.L.left<=0&&!__mh.L.done)__mh.finish();
 });
 await sleep(100);
 // click next on win to go to globe
 const u=Math.min(1180/1024,820/768);
 await pg.mouse.click(590+(600-512)*u,410+(515-384)*u);
 await sleep(700);
 const st1=await pg.evaluate(()=>__mh.state);
 console.log('after win click state',st1);
 if(st1==='globe')await pg.screenshot({path:OUT+'globe.png'});
 else res.errors.push('expected globe after win next, got '+st1);
 // click through to reward
 await pg.mouse.click(590,410);
 await sleep(700);
 const st2=await pg.evaluate(()=>__mh.state);
 console.log('after globe click state',st2);
 if(st2==='reward')await pg.screenshot({path:OUT+'reward-town.png'});
 else res.errors.push('expected reward, got '+st2);

 fs.writeFileSync(OUT+'results.json',JSON.stringify(res,null,2));
 console.log('ERRORS',res.errors.length,res.errors);
 await b.close();
 process.exit(res.errors.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
