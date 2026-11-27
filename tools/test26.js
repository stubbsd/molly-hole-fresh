// v8: clear-all 21–26, regression 1–20, density, rewards, globe, glow, resume, frame timing at iPad sizes.
const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs'),path=require('path');
const URL=process.env.URL||'http://127.0.0.1:8931/';
const OUT=path.join(__dirname,'../proof/v7')+path.sep;
fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
function worldOf(n){return n<20?(n/5)|0:4+(n-20);}
async function stats(pg){return pg.evaluate(()=>{const P=__mh.PERF,n=Math.min(P.n,1200),dt=[],cpu=[];for(let i=0;i<n;i++){dt.push(P.dt[i]);cpu.push(P.cpu[i]);}
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);const q=(a,f)=>a[Math.min(a.length-1,(a.length*f)|0)];
 return {frames:n,dtP50:+q(dt,.5).toFixed(2),dtP99:+q(dt,.99).toFixed(2),dtMax:+dt[n-1].toFixed(2),over20ms:dt.filter(v=>v>20).length,cpuP50:+q(cpu,.5).toFixed(2),cpuP99:+q(cpu,.99).toFixed(2),cpuMax:+cpu[n-1].toFixed(2)};});}
async function clickLog(pg,lx,ly,W=1024,H=768){const u=Math.min(W/1024,H/768),ox=(W-1024*u)/2,oy=(H-768*u)/2;await pg.mouse.click(ox+lx*u,oy+ly*u);}

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const res={levels:[],errors:[]};
 const pg=await b.newPage();
 pg.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
 await pg.setViewport({width:1024,height:768,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(500);

 // --- fresh map ---
 res.boot=await pg.evaluate(()=>({state:__mh.state,mp:__mh.MP.length,stars:__mh.P.stars.length,owned:__mh.P.owned.length,rw:__mh.P.rw.length}));
 await pg.screenshot({path:OUT+'map-start.png'});

 // --- migrate: a finished 1–20 save must unlock 21 and keep coins ---
 await pg.evaluate(()=>{
  localStorage.setItem('mollyHoleFresh1',JSON.stringify({coins:77,stars:Array(20).fill(3),skin:9,owned:[1,1,1,1,1,1,1,1,1,1],gift:1,rw:[1,1,1,1]}));
  localStorage.removeItem('mollyHoleFresh1Run');
 });
 await pg.reload({waitUntil:'load'});await sleep(500);
 res.migrate=await pg.evaluate(()=>{
  const P=__mh.P,open21=P.stars[19]>0;
  return {coins:P.coins,starsLen:P.stars.length,ownedLen:P.owned.length,rwLen:P.rw.length,rw:P.rw.slice(),ownedNew:P.owned.slice(8),skin:P.skin,open21};
 });

 // start from a fully unlocked-through-20 save (fair test of 21–26 with Town ×2 start)
 await pg.evaluate(()=>{
  const P=__mh.P;P.coins=200;P.stars=Array(26).fill(0);for(let i=0;i<20;i++)P.stars[i]=3;
  P.rw=[1,1,1,1,0,0,0,0,0,0];P.owned=[1,1,1,1,1,1,1,1,1,1,0,0,0,0];P.skin=0;
  localStorage.setItem('mollyHoleFresh1',JSON.stringify(P));
 });
 await pg.reload({waitUntil:'load'});await sleep(400);
 await pg.screenshot({path:OUT+'map-after-20.png'});

 // --- clear-all 1–26 ---
 for(let lv=0;lv<26;lv++){
  await pg.evaluate(n=>__mh.start(n),lv);
  await sleep(80);
  const before=await pg.evaluate(()=>({n:__mh.L.n+1,w:__mh.L.w,NE:__mh.NE,left:__mh.L.left,maxS:__mh.L.maxS,tg:__mh.L.tg,gain:+__mh.L.gain.toFixed(3),r0:+__mh.hole.r.toFixed(1),par:__mh.L.par,state:__mh.state}));
  if(lv===0||lv>=20)await pg.screenshot({path:OUT+(lv===0?'town-level1-after.png':`world-level${lv+1}.png`)});
  const cleared=await pg.evaluate(()=>__mh.clear());
  const after=await pg.evaluate(()=>{
    const es=__mh.E.slice(0,__mh.NE);
    return {left:__mh.L.left,allEaten:es.every(e=>!e.alive||e.fall),finalR:+__mh.hole.rt.toFixed(1)};
  });
  await pg.evaluate(()=>__mh.finish());
  const win=await pg.evaluate(()=>({state:__mh.state,stars:__mh.L.stars,worldDone:__mh.L.worldDone,newRw:__mh.L.newRw,rw:__mh.P.rw.slice(),owned:__mh.P.owned.slice(8)}));
  const row={level:lv+1,world:WN[worldOf(lv)],...before,cleared,after,win:win.state,stars:win.stars,worldDone:win.worldDone,newRw:win.newRw};
  res.levels.push(row);
  const ok=!cleared.stuck&&after.allEaten&&win.state==='win';
  console.log(JSON.stringify({ok,level:row.level,world:row.world,NE:before.NE,gain:before.gain,r0:before.r0,finalR:after.finalR,stars:win.stars,stuck:cleared.stuck,worldDone:win.worldDone,newRw:win.newRw}));
  if(!ok)res.errors.push('clear failed L'+(lv+1)+' '+JSON.stringify({cleared,after,win}));

  if(win.worldDone){
   // walk globe + reward UI
   await sleep(200);
   await clickLog(pg, lv<25?600:512, 515);
   for(let i=0;i<30&&await pg.evaluate(()=>__mh.state)!=='globe';i++)await sleep(50);
   if(lv>=19)await pg.screenshot({path:OUT+`globe-after-world${worldOf(lv)+1}.png`});
   await clickLog(pg,512,700);
   for(let i=0;i<30&&await pg.evaluate(()=>__mh.state)!=='reward';i++)await sleep(50);
   await sleep(200);
   if(lv>=19)await pg.screenshot({path:OUT+`reward-world${worldOf(lv)+1}.png`});
   // back to map so we can start() the next without trans/afterRw
   await pg.evaluate(()=>{/* leave reward without starting next */});
  }
 }

 res.rewards=await pg.evaluate(()=>({rw:__mh.P.rw.slice(),owned:__mh.P.owned.slice(),skin:__mh.P.skin}));
 // map all done
 await pg.evaluate(()=>{location.reload();}); // will resume? we didn't leave a run. win() calls clearRun. But we may have last start? finish/win clears run.
 await sleep(600);
 // After last reward we didn't click play; state may still be reward. Force map via reload; P should be saved.
 res.afterAll=await pg.evaluate(()=>({state:__mh.state,rw:__mh.P.rw.slice(),stars:__mh.P.stars.slice(),owned:__mh.P.owned.slice(8)}));
 if(await pg.evaluate(()=>__mh.state)!=='map'){
  await pg.evaluate(()=>localStorage.removeItem('mollyHoleFresh1Run'));
  await pg.reload({waitUntil:'load'});await sleep(400);
 }
 await pg.screenshot({path:OUT+'map-all-done.png'});

 // wardrobe with all reward skins
 await clickLog(pg,946,45);await sleep(300);
 await pg.screenshot({path:OUT+'skins-with-new-rewards.png'});
 res.skinsPage=await pg.evaluate(()=>__mh.state);

 // --- leftover glow (Farmyard reward rw[8]) + helper arrow ---
 await pg.evaluate(()=>{/* close skins if needed */});
 await clickLog(pg,976,50);await sleep(200);
 await pg.evaluate(()=>__mh.start(24)); // farm, already granted rw[8]
 await sleep(100);
 const glow=await pg.evaluate(()=>{
  const r=__mh.clear(3);
  return {left:__mh.L.left,arrow:__mh.L.arrow,rw8:__mh.P.rw[8],clear:r};
 });
 await sleep(250);
 await pg.screenshot({path:OUT+'glow-arrow-farm.png'});
 res.glow=glow;

 // --- sprinkle cheer (Sweet Shop rw[5]) ---
 await pg.evaluate(()=>__mh.start(21));
 await sleep(80);
 res.sprinkle=await pg.evaluate(()=>{
  const h=__mh.hole,es=__mh.E;
  let e=null;for(let i=0;i<__mh.NE;i++)if(es[i].alive&&!es[i].fall&&es[i].s<h.r*.95){e=es[i];break;}
  if(!e)return {ok:false};
  h.x=e.x;h.y=e.y;__mh.clear(__mh.L.left-1);
  return {left:__mh.L.left,sprinkles:__mh.sprinkles,rw5:__mh.P.rw[5]};
 });
 await sleep(80);
 await pg.screenshot({path:OUT+'sprinkle-cheer.png'});

 // --- snow flurry (equip snowflake skin 12) ---
 await pg.evaluate(()=>{__mh.P.skin=12;__mh.start(23);});
 await sleep(80);
 res.flurry=await pg.evaluate(()=>{
  __mh.clear(__mh.L.left-1);
  return {flakes:__mh.flakes,skin:__mh.P.skin,left:__mh.L.left};
 });
 await sleep(80);
 await pg.screenshot({path:OUT+'snow-flurry.png'});

 // --- resume on a new level (Dinosaur Land) ---
 await pg.evaluate(()=>{
  __mh.P.skin=0;
  __mh.start(20);
 });
 await sleep(80);
 await pg.evaluate(()=>{
  const h=__mh.hole;h.x=1100;h.y=700;h.r=h.rt;
  __mh.clear(__mh.L.left-8);
 });
 await pg.evaluate(()=>{ // force a run save
  // saveRun is not exposed; trigger via pause path: startLevel already saveRun, mutate and write
  try{const L=__mh.L,h=__mh.hole;let d='';for(let i=0;i<__mh.NE;i++)d+=(__mh.E[i].alive&&!__mh.E[i].fall)?'1':'0';
   localStorage.setItem('mollyHoleFresh1Run',JSON.stringify({n:L.n,t:L.t,x:h.x,y:h.y,r:h.rt,e:L.earned,d:d}));
  }catch(e){}
 });
 await pg.reload({waitUntil:'load'});await sleep(600);
 res.resume=await pg.evaluate(()=>({state:__mh.state,level:__mh.L.n+1,left:__mh.L.left,NE:__mh.NE}));
 await pg.screenshot({path:OUT+'resume-dino-paused.png'});
 // dismiss pause
 await clickLog(pg,512,330);await sleep(250);
 res.resume.after=await pg.evaluate(()=>__mh.state);

 // --- short bot play + frame timing on Town 1 and Dino (speed 1) ---
 const botTimes=[];
 async function bot(pg,maxMs){
  await pg.mouse.move(512,400);await pg.mouse.down();const t0=Date.now();
  while(Date.now()-t0<maxMs){
   const s=await pg.evaluate(()=>{const m=__mh;if(m.state!=='play')return null;const h=m.hole;let best=null,bd=1e9;
    for(let i=0;i<m.NE;i++){const e=m.E[i];if(!e.alive||e.fall||e.s>=h.r*.95)continue;if(e.x<0||e.x>2048)continue;const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<bd){bd=d;best=e;}}
    return best?{dx:best.x-h.x,dy:best.y-h.y,left:m.L.left,t:m.L.t}:{dx:0,dy:0,left:m.L.left,t:m.L.t};});
   if(!s||s.left<=0)break;
   const d=Math.hypot(s.dx,s.dy)||1,m=Math.min(90,10+d*.6);
   await pg.mouse.move(512+s.dx/d*m,400+s.dy/d*m,{steps:2});await sleep(40);
  }
  await pg.mouse.up();
 }
 for(const lv of [0,20]){
  await pg.evaluate(()=>localStorage.removeItem('mollyHoleFresh1Run'));
  await pg.reload({waitUntil:'load'});await sleep(400);
  await pg.evaluate(n=>__mh.start(n),lv);
  await sleep(100);
  await pg.evaluate(()=>{__mh.speed=3;__mh.PERF.n=0;__mh.PERF.i=0;});
  await bot(pg,90000);
  const st=await stats(pg);
  const info=await pg.evaluate(()=>({state:__mh.state,left:__mh.L.left,gameTime:+__mh.L.t.toFixed(1),par:__mh.L.par,finalR:+__mh.hole.rt.toFixed(1)}));
  const row={level:lv+1,...info,...st};
  botTimes.push(row);
  console.log('BOT',JSON.stringify(row));
  await pg.evaluate(()=>{__mh.speed=1;});
 }
 res.bot=botTimes;

 // --- frame timing at 6 iPad sizes, real speed, busiest levels ---
 res.sizes=[];
 const sizes=[[1024,768],[768,1024],[1180,820],[820,1180],[1366,1024],[1024,1366]];
 for(const [W,H] of sizes)for(const lv of [4,21]){ // Town 5 (~208) and Sweet Shop (~247)
  await pg.setViewport({width:W,height:H,deviceScaleFactor:2});
  await pg.evaluate(()=>localStorage.removeItem('mollyHoleFresh1Run'));
  await pg.reload({waitUntil:'load'});await sleep(450);
  await pg.evaluate(n=>__mh.start(n),lv);
  await sleep(120);
  await pg.evaluate(()=>{__mh.speed=1;__mh.PERF.n=0;__mh.PERF.i=0;});
  await pg.mouse.move(W/2,H/2);await pg.mouse.down();
  for(let i=0;i<70;i++){await pg.mouse.move(W/2+80*Math.cos(i/9),H/2+80*Math.sin(i/9),{steps:2});await sleep(100);}
  await pg.mouse.up();
  const s=await stats(pg);
  const row={size:W+'x'+H,level:lv+1,objects:await pg.evaluate(()=>__mh.NE),...s};
  res.sizes.push(row);
  console.log('SIZE',JSON.stringify(row));
  if(lv===21)await pg.screenshot({path:OUT+`size-${W}x${H}-level22.png`});
 }

 fs.writeFileSync(OUT+'results.json',JSON.stringify(res,null,1));
 console.log('SUMMARY',JSON.stringify({boot:res.boot,migrate:res.migrate,rewards:res.rewards,glow:res.glow,sprinkle:res.sprinkle,flurry:res.flurry,resume:res.resume,errors:res.errors,cleared:res.levels.filter(l=>!l.cleared.stuck&&l.after.allEaten).length,bot:res.bot}));
 await b.close();
})().catch(e=>{console.error(e);process.exit(1);});
