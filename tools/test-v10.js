// v10: intermingled layouts + free roam / road rules / tracks. clear-all 1–26, movement, resume, iPad timing.
const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs'),path=require('path');
const URL=process.env.URL||'http://127.0.0.1:8931/';
const OUT=path.join(__dirname,'../proof/v10')+path.sep;
fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
function worldOf(n){return n<20?(n/5)|0:4+(n-20);}
const SEED=4242;
async function stats(pg){return pg.evaluate(()=>{const P=__mh.PERF,n=Math.min(P.n,1200),dt=[],cpu=[];for(let i=0;i<n;i++){dt.push(P.dt[i]);cpu.push(P.cpu[i]);}
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);const q=(a,f)=>a.length?a[Math.min(a.length-1,(a.length*f)|0)]:0;
 return {frames:n,dtP50:+q(dt,.5).toFixed(2),dtP99:+q(dt,.99).toFixed(2),dtMax:+(dt[n-1]||0).toFixed(2),over20ms:dt.filter(v=>v>20).length,cpuP50:+q(cpu,.5).toFixed(2),cpuP99:+q(cpu,.99).toFixed(2),cpuMax:+(cpu[n-1]||0).toFixed(2)};});}

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const res={levels:[],errors:[],move:{},resume:{},sizes:{}};
 const pg=await b.newPage();
 pg.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);

 // --- movement + layout checks on representative levels ---
 const MOVE_LV=[0,5,10,15,20,21,22,23,24,25];
 for(const lv of MOVE_LV){
  const row=await pg.evaluate((n,seed)=>{
   __mh.start(n,seed);
   __mh.speed=0;
   const E=__mh.E,NE=__mh.NE,PATHS=__mh.PATHS,JUNCTS=__mh.JUNCTS,L=__mh.L,hole=__mh.hole;
   const snap=()=>E.slice(0,NE).map(e=>({x:e.x,y:e.y,ps:e.ps,mv:e.mv,t:e.t,s:e.s,alive:e.alive,pi:e.pi,off:e.off,v:e.v,id:e.v2}));
   const before=snap();
   const roam0=before.filter(e=>e.mv===3&&e.alive);
   const path0=before.filter(e=>e.mv===1&&e.pi!=null&&e.alive);
   const lights=E.slice(0,NE).filter(e=>e.t===8&&e.alive);
   const kinds=PATHS.map(P=>P.kind);
   const holeOnRoad=__mh.onRoad(hole.x,hole.y,(hole.r||30)+40);
   const nospr=E.slice(0,NE).filter(e=>!e.spr).length;
   // 3 seconds of sim
   __mh.tick(360);
   const after=snap();
   let roamMoved=0,roamStuckEdge=0,minPair=1e9,pairs=0;
   for(let i=0;i<roam0.length;i++){
    const a=before[i]&&before.find((b,idx)=>idx>=0&&after[idx]&&/*placeholder*/0);
   }
   roam0.forEach((e,i)=>{
    const i0=before.indexOf? -1 : -1;
   });
   for(let i=0;i<NE;i++){
    if(before[i].mv!==3||!before[i].alive)continue;
    const d=Math.hypot(after[i].x-before[i].x,after[i].y-before[i].y);
    if(d>8)roamMoved++;
    const e=after[i];
    if((e.x<24||e.x>2048-24||e.y<24||e.y>1280-24)&&d<4)roamStuckEdge++;
   }
   for(let i=0;i<NE;i++)if(after[i].mv===3&&after[i].alive){
    for(let j=i+1;j<NE;j++)if(after[j].mv===3&&after[j].alive){
     const d=Math.hypot(after[i].x-after[j].x,after[i].y-after[j].y)-(after[i].s+after[j].s);
     if(d<minPair)minPair=d;pairs++;
    }
   }
   // path vehicles stay on their path kind
   let offPath=0,overlap=0,roadVeh=0,trackVeh=0;
   const pathNow=after.map((e,i)=>({...e,i})).filter(e=>e.mv===1&&e.pi!=null&&e.alive);
   pathNow.forEach(e=>{
    const P=PATHS[e.pi];if(!P){offPath++;return;}
    if(P.kind==='road')roadVeh++;else trackVeh++;
    if(!__mh.onRoad(e.x,e.y,P.w*0.7+8)&&Math.abs(e.off)>P.w/2+12)offPath++;
   });
   // same-lane overlaps
   for(let i=0;i<pathNow.length;i++)for(let j=i+1;j<pathNow.length;j++){
    const a=pathNow[i],b=pathNow[j];
    if(a.pi!==b.pi||(a.off>0)!==(b.off>0))continue;
    const len=PATHS[a.pi].len;let g=Math.abs(((a.ps-b.ps)%len+len)%len);g=Math.min(g,len-g);
    if(g<a.s*.45+b.s*.45+8)overlap++;
   }
   // cars at red should not advance
   let redStops=0,redFails=0,approached=0;
   if(n<5){
    const marked=[];
    for(let i=0;i<NE;i++){
     const e=after[i];if(!(e.mv===1&&e.pi!=null&&e.alive&&PATHS[e.pi].kind==='road'))continue;
     for(const J of JUNCTS){
      for(const arm of J.arms){
       if(arm.pi!==e.pi)continue;
       const dir=e.v>=0?1:-1,len=PATHS[e.pi].len;let d=((arm.s-e.ps)*dir)%len;if(d<0)d+=len;
       const ph=__mh.juncPhase(J,arm.group);
       if(d>4&&d<70&&ph!==2){marked.push(i);approached++;}
      }
     }
    }
    const mid=after.map(e=>e.ps);
    __mh.tick(60); // 0.5s more, light still likely red (red lasts 4s)
    marked.forEach(i=>{
     const e=__mh.E[i];const moved=Math.abs(e.ps-mid[i]);
     if(moved<2)redStops++;else redFails++;
    });
   }
   return {
    level:n+1,world:L.w,NE,left:L.left,seed:L.seed,nospr,holeOnRoad,
    roam:roam0.length,path:path0.length,lights:lights.length,kinds,
    roamMoved,roamStuckEdge,minPair:+(minPair===1e9?0:minPair).toFixed(1),
    offPath,overlap,roadVeh,trackVeh,redStops,redFails,approached,
    juncs:JUNCTS.length,paths:PATHS.length,par:L.par,gain:+L.gain.toFixed(3),
    hole:{x:+hole.x.toFixed(1),y:+hole.y.toFixed(1),r:+hole.r.toFixed(1)}
   };
  },lv,SEED);
  res.move[lv+1]=row;
  const issues=[];
  if(row.nospr)issues.push('nospr='+row.nospr);
  if(row.holeOnRoad)issues.push('hole on road');
  if(row.roam<4)issues.push('too few roamers '+row.roam);
  if(row.roam && row.roamMoved/row.roam<0.7)issues.push('roamers not moving '+row.roamMoved+'/'+row.roam);
  if(row.roamStuckEdge>2)issues.push('stuck at edge '+row.roamStuckEdge);
  if(row.minPair<-8)issues.push('clumping minPair='+row.minPair);
  if(row.offPath>2)issues.push('off path '+row.offPath);
  if(row.overlap>0)issues.push('vehicle overlap '+row.overlap);
  if(lv<5 && row.lights<2)issues.push('missing lights');
  if(lv>=5 && row.lights>0)issues.push('lights in non-town');
  if(lv<5 && row.roadVeh<4)issues.push('few road vehicles');
  if(lv===24 && row.trackVeh<1)issues.push('no track vehicles on farm');
  if(lv<5 && row.approached && row.redFails>row.redStops)issues.push('cars not stopping '+JSON.stringify({s:row.redStops,f:row.redFails,a:row.approached}));
  row.ok=!issues.length;
  row.issues=issues;
  if(issues.length)res.errors.push('move L'+(lv+1)+' '+issues.join('; '));
  console.log(JSON.stringify(row));
 }

 // shots of intermingled worlds after a little roam
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 for(const [lv,name] of [[0,'town'],[5,'space'],[10,'magical'],[15,'undersea'],[20,'dino'],[21,'sweet'],[22,'jungle'],[23,'north'],[24,'farm'],[25,'fair']]){
  await pg.evaluate((n,seed)=>{__mh.start(n,seed);__mh.speed=0;__mh.tick(180);},lv,SEED);
  await sleep(80);
  await pg.screenshot({path:OUT+name+'-level'+(lv+1)+'.png'});
 }

 // --- resume with seed: catch-up should match ---
 res.resume=await pg.evaluate(seed=>{
  __mh.start(0,seed);
  __mh.speed=0;
  __mh.tick(480);
  const t=__mh.L.t,seed1=__mh.L.seed;
  const pos=__mh.E.slice(0,__mh.NE).filter(e=>e.alive&&(e.mv===1||e.mv===3)).slice(0,12).map(e=>({t:e.t,x:+e.x.toFixed(2),y:+e.y.toFixed(2),ps:+(e.ps||0).toFixed(2),mv:e.mv}));
  // force a save by writing what saveRun would write, via localStorage from a second start? we'll reload after exposing
  return {t,seed:seed1,pos,left:__mh.L.left,NE:__mh.NE};
 },SEED);
 // trigger save: play for 1.6s wall time with speed 0 (no extra motion)
 await pg.evaluate(()=>{__mh.speed=0;});
 await sleep(1800);
 const saved=await pg.evaluate(()=>JSON.parse(localStorage.getItem('mollyHoleFresh1Run')||'null'));
 res.resume.savedSeed=saved&&(saved.s!=null?saved.s:saved.seed);
 res.resume.savedT=saved&&saved.t;
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 res.resume.after=await pg.evaluate(expect=>{
  const st=__mh.state,seed=__mh.L.seed,t=__mh.L.t,n=__mh.L.n;
  const pos=__mh.E.slice(0,__mh.NE).filter(e=>e.alive&&(e.mv===1||e.mv===3)).slice(0,12).map(e=>({t:e.t,x:+e.x.toFixed(2),y:+e.y.toFixed(2),ps:+(e.ps||0).toFixed(2),mv:e.mv}));
  let maxD=0;
  for(let i=0;i<Math.min(pos.length,expect.length);i++){
   const d=Math.hypot(pos[i].x-expect[i].x,pos[i].y-expect[i].y);
   if(d>maxD)maxD=d;
  }
  return {state:st,seed,t,n,pos,maxD:+maxD.toFixed(2),left:__mh.L.left};
 },res.resume.pos);
 if(!(res.resume.after.state==='pause'&&res.resume.after.seed===SEED&&res.resume.after.maxD<4)){
  res.errors.push('resume mismatch '+JSON.stringify(res.resume.after));
 }
 console.log('RESUME',JSON.stringify({savedSeed:res.resume.savedSeed,savedT:res.resume.savedT,after:res.resume.after}));

 // --- clear-all 1–26 ---
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(300);
 await pg.evaluate(()=>{
  const P=__mh.P;P.coins=200;P.stars=Array(26).fill(0);for(let i=0;i<20;i++)P.stars[i]=3;
  P.rw=[1,1,1,1,0,0,0,0,0,0];P.owned=[1,1,1,1,1,1,1,1,1,1,0,0,0,0];P.skin=0;
  localStorage.setItem('mollyHoleFresh1',JSON.stringify(P));
 });
 await pg.reload({waitUntil:'load'});await sleep(300);

 for(let lv=0;lv<26;lv++){
  await pg.evaluate((n,seed)=>{__mh.start(n,seed);__mh.speed=0;},lv,SEED);
  const before=await pg.evaluate(()=>({n:__mh.L.n+1,w:__mh.L.w,NE:__mh.NE,left:__mh.L.left,maxS:__mh.L.maxS,tg:__mh.L.tg,gain:+__mh.L.gain.toFixed(3),r0:+__mh.hole.r.toFixed(1),par:__mh.L.par,seed:__mh.L.seed,state:__mh.state}));
  const cleared=await pg.evaluate(()=>__mh.clear());
  const after=await pg.evaluate(()=>{
    const es=__mh.E.slice(0,__mh.NE);
    return {left:__mh.L.left,allEaten:es.every(e=>!e.alive||e.fall),finalR:+__mh.hole.rt.toFixed(1),nospr:es.filter(e=>!e.spr).length};
  });
  await pg.evaluate(()=>__mh.finish());
  const win=await pg.evaluate(()=>({state:__mh.state,stars:__mh.L.stars}));
  const ok=!cleared.stuck&&after.allEaten&&win.state==='win'&&!after.nospr;
  const row={ok,level:lv+1,world:WN[worldOf(lv)],...before,cleared,after,win:win.state,stars:win.stars};
  res.levels.push(row);
  console.log(JSON.stringify(row));
  if(!ok)res.errors.push('clear failed L'+(lv+1)+' '+JSON.stringify({cleared,after,win}));
 }

 // --- frame timing at 6 iPad sizes on Town L1 and Dino L21 ---
 const sizes=[[1024,768],[768,1024],[1180,820],[820,1180],[1366,1024],[1024,1366]];
 for(const [W,H] of sizes){
  await pg.setViewport({width:W,height:H,deviceScaleFactor:2});
  for(const lv of [0,20]){
   await pg.evaluate(n=>{__mh.start(n,4242);__mh.speed=1;__mh.PERF.n=0;__mh.PERF.i=0;},lv);
   await sleep(2500);
   const st=await stats(pg);
   const key=W+'x'+H+'-L'+(lv+1);
   res.sizes[key]=st;
   console.log('SIZE',key,JSON.stringify(st));
   if(lv===20)await pg.screenshot({path:OUT+`size-${W}x${H}-level21.png`});
   if(st.cpuP50>10||st.dtP50>20)res.errors.push('slow '+key+' '+JSON.stringify(st));
  }
 }

 fs.writeFileSync(OUT+'results.json',JSON.stringify(res,null,2));
 console.log('ERRORS',res.errors.length,res.errors);
 await b.close();
 process.exit(res.errors.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
