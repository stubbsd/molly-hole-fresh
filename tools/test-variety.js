// v9: seeded variety, rares, post-level treats, hole start, resume, clear-all, iPad sizes, offline.
const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs'),path=require('path');
const URL=process.env.URL||'http://127.0.0.1:8932/';
const OUT=path.join(__dirname,'../proof/v9')+path.sep;
fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
function worldOf(n){return n<20?(n/5)|0:4+(n-20);}
async function stats(pg){return pg.evaluate(()=>{const P=__mh.PERF,n=Math.min(P.n,1200),dt=[],cpu=[];for(let i=0;i<n;i++){dt.push(P.dt[i]);cpu.push(P.cpu[i]);}
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);const q=(a,f)=>a[Math.min(a.length-1,(a.length*f)|0)];
 return {frames:n,dtP50:+q(dt,.5).toFixed(2),dtP99:+q(dt,.99).toFixed(2),dtMax:+dt[n-1].toFixed(2),over20ms:dt.filter(v=>v>20).length,cpuP50:+q(cpu,.5).toFixed(2),cpuP99:+q(cpu,.99).toFixed(2),cpuMax:+cpu[n-1].toFixed(2)};});}
async function clickLog(pg,lx,ly,W=1024,H=768){const u=Math.min(W/1024,H/768),ox=(W-1024*u)/2,oy=(H-768*u)/2;await pg.mouse.click(ox+lx*u,oy+ly*u);}
async function snap(pg,info){return pg.evaluate(info=>{
  const es=__mh.E.slice(0,__mh.NE);
  const rares=es.filter(e=>e.rare).map(e=>({id:e.v2,x:e.x|0,y:e.y|0,s:e.s,alive:!!e.alive,fall:e.fall}));
  return {n:__mh.L.n,seed:__mh.L.seed,NE:__mh.NE,left:__mh.L.left,maxS:__mh.L.maxS,tg:__mh.L.tg,gain:+__mh.L.gain.toFixed(3),
   hole:{x:+__mh.hole.x.toFixed(1),y:+__mh.hole.y.toFixed(1),r:+__mh.hole.r.toFixed(1)},
   rares:rares,raresN:__mh.L.rares,treat:__mh.L.treat,hint:__mh.L.hint,sig:__mh.sig(),state:__mh.state,...info};
},info||{});}

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const res={levels:[],errors:[],seeds:{}};
 const pg=await b.newPage();
 pg.on('pageerror',e=>{console.log('PAGEERR',e.message);res.errors.push(e.message);});
 await pg.setViewport({width:1024,height:768,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);

 // ---------- same seed = same layout; different seeds differ ----------
 const SEEDS=[111,222,424242];
 await pg.evaluate(()=>{__mh.P.rw=[0,0,0,0,0,0,0,0,0,0];__mh.P.owned=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];__mh.P.skin=0;__mh.P.stars=Array(26).fill(0);__mh.P.coins=0;});
 const layouts={};
 for(const seed of SEEDS){
  layouts[seed]=await pg.evaluate((n,s)=>{__mh.start(n,s);return {n:__mh.L.n,seed:__mh.L.seed,NE:__mh.NE,left:__mh.L.left,raresN:__mh.L.rares,treat:__mh.L.treat,hint:__mh.L.hint,sig:__mh.sig(),hole:{x:+__mh.hole.x.toFixed(1),y:+__mh.hole.y.toFixed(1),r:+__mh.hole.r.toFixed(1)}};},0,seed);
 }
 const again=await pg.evaluate((n,s)=>{__mh.start(n,s);return {sig:__mh.sig(),hole:{x:+__mh.hole.x.toFixed(1),y:+__mh.hole.y.toFixed(1),r:+__mh.hole.r.toFixed(1)},seed:__mh.L.seed};},0,SEEDS[0]);
 res.variety={
  sameSeedMatch:again.sig===layouts[SEEDS[0]].sig && again.hole.x===layouts[SEEDS[0]].hole.x,
  holes:SEEDS.map(s=>layouts[s].hole),
  rares:SEEDS.map(s=>layouts[s].raresN),
  treats:SEEDS.map(s=>layouts[s].treat),
  sigsDiffer:layouts[SEEDS[0]].sig!==layouts[SEEDS[1]].sig && layouts[SEEDS[1]].sig!==layouts[SEEDS[2]].sig,
  holeDiffers:!(layouts[SEEDS[0]].hole.x===layouts[SEEDS[1]].hole.x && layouts[SEEDS[0]].hole.y===layouts[SEEDS[1]].hole.y)
 };
 if(!res.variety.sameSeedMatch)res.errors.push('same seed produced a different layout');
 if(!res.variety.sigsDiffer)res.errors.push('different seeds produced the same layout');
 console.log('VARIETY',JSON.stringify(res.variety));

 // proof: two Town L1 layouts
 await pg.evaluate((n,s)=>__mh.start(n,s),0,SEEDS[0]);await sleep(80);
 await pg.screenshot({path:OUT+'town-level1-seed111.png'});
 await pg.evaluate((n,s)=>__mh.start(n,s),0,SEEDS[1]);await sleep(80);
 await pg.screenshot({path:OUT+'town-level1-seed222.png'});

 // find a seed with a visible rare on Town 1, and seeds for each treat kind
 const found=await pg.evaluate(()=>{
  const out={rare:null,treat:[null,null,null]};
  for(let s=1;s<1200 && (!out.rare || out.treat.some(v=>v==null));s++){
   __mh.P.owned=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];__mh.P.skin=0;
   __mh.start(0,s);
   const rares=[];for(let i=0;i<__mh.NE;i++){const e=__mh.E[i];if(e.rare)rares.push({i,id:e.v2,x:e.x,y:e.y,s:e.s});}
   const info={seed:s,rares,treat:Object.assign({},__mh.L.treat),NE:__mh.NE,hole:{x:__mh.hole.x,y:__mh.hole.y}};
   if(!out.rare && rares.length)out.rare=info;
   const k=info.treat&&info.treat.k;
   if((k===0||k===1||k===2)&&out.treat[k]==null)out.treat[k]=info;
  }
  return out;
 });
 res.found={rareSeed:found.rare&&found.rare.seed,rareCount:found.rare&&found.rare.rares.length,treatSeeds:found.treat.map(t=>t&&t.seed),treats:found.treat.map(t=>t&&t.treat)};
 console.log('FOUND',JSON.stringify(res.found));
 if(!found.rare)res.errors.push('no rare item in first 800 Town 1 seeds');

 if(found.rare){
  await pg.evaluate(info=>{
   __mh.start(0,info.seed);
   const r=info.rares[0];__mh.hole.x=r.x;__mh.hole.y=r.y;
  },found.rare);
  await sleep(120);
  await pg.screenshot({path:OUT+'rare-item.png'});
  // confirm rare is required to clear (counts) and is swallowable
  res.rareClear=await pg.evaluate(()=>{
   const before=__mh.L.left,nRares=__mh.L.rares;
   const c=__mh.clear();
   return {before,nRares,left:c.left,stuck:c.stuck,finalR:c.r,allGone:__mh.E.slice(0,__mh.NE).every(e=>!e.alive||e.fall||!e.rare)};
  });
  if(res.rareClear.stuck||res.rareClear.nRares<1)res.errors.push('rare clear failed '+JSON.stringify(res.rareClear));
  console.log('RARECLEAR',JSON.stringify(res.rareClear));
 }

 // treat proof shots
 for(let k=0;k<3;k++){
  const info=found.treat[k];if(!info)continue;
  await pg.evaluate(s=>{__mh.P.owned=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];__mh.P.skin=0;__mh.P.coins=10;__mh.start(0,s);},info.seed);
  await sleep(40);
  const before=await pg.evaluate(()=>({coins:__mh.P.coins,owned:__mh.P.owned.slice(0,8),skin:__mh.P.skin,treat:__mh.L.treat}));
  await pg.evaluate(()=>{__mh.clear();__mh.finish();});
  await sleep(200);
  const after=await pg.evaluate(()=>({state:__mh.state,coins:__mh.P.coins,owned:__mh.P.owned.slice(0,8),skin:__mh.P.skin,earned:__mh.L.earned,treat:__mh.L.treat}));
  const name=['coins','skin','trinket'][k];
  await pg.screenshot({path:OUT+'win-treat-'+name+'.png'});
  const row={kind:name,before,after};
  res['treat_'+name]=row;
  if(after.state!=='win')res.errors.push('treat '+name+' did not reach win');
  if(k===0 && !(after.coins>before.coins))res.errors.push('coin treat did not add coins');
  if(k===1 && !(after.owned[info.treat.sk]===1))res.errors.push('skin treat did not unlock skin '+info.treat.sk);
  if(k===2 && !(after.coins>=before.coins+6))res.errors.push('trinket treat did not add coins');
  console.log('TREAT',JSON.stringify({kind:name,treat:after.treat,coins:[before.coins,after.coins],skin:after.skin}));
 }

 // ---------- resume same seed / same remaining ----------
 await pg.evaluate(()=>{__mh.P.owned=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];__mh.P.skin=0;__mh.start(0,111);});
 await sleep(50);
 const pre=await pg.evaluate(()=>{
  const h=__mh.hole;h.x=1100;h.y=700;h.r=h.rt;
  const left0=__mh.L.left;__mh.clear(left0-12);
  __mh.save();
  return {seed:__mh.L.seed,left:__mh.L.left,NE:__mh.NE,sig:__mh.sig(),hole:{x:+h.x.toFixed(2),y:+h.y.toFixed(2),r:+h.rt.toFixed(2)}};
 });
 await pg.reload({waitUntil:'load'});await sleep(500);
 const post=await pg.evaluate(()=>({state:__mh.state,seed:__mh.L.seed,left:__mh.L.left,NE:__mh.NE,sig:__mh.sig(),hole:{x:+__mh.hole.x.toFixed(2),y:+__mh.hole.y.toFixed(2),r:+__mh.hole.rt.toFixed(2)}}));
 await pg.screenshot({path:OUT+'resume-paused-seed111.png'});
 res.resume={pre,post,seedOk:post.seed===111,leftOk:post.left===pre.left,sigOk:post.sig===pre.sig,state:post.state};
 if(!(res.resume.seedOk&&res.resume.leftOk&&res.resume.sigOk&&post.state==='pause'))res.errors.push('resume mismatch '+JSON.stringify(res.resume));
 console.log('RESUME',JSON.stringify({seedOk:res.resume.seedOk,leftOk:res.resume.leftOk,sigOk:res.resume.sigOk,state:post.state,left:post.left}));
 await clickLog(pg,512,330);await sleep(200);

 // ---------- clear-all 26 levels, several seeds ----------
 // unlock through-20 rewards so later levels start at x2 and world rewards still grant
 const CLEAR_SEEDS=[111,99991,424242];
 res.clears=[];
 for(const seed of CLEAR_SEEDS){
  await pg.evaluate(()=>{
   const P=__mh.P;P.coins=50;P.stars=Array(26).fill(0);for(let i=0;i<20;i++)P.stars[i]=0;
   P.rw=[0,0,0,0,0,0,0,0,0,0];P.owned=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];P.skin=0;
  });
  let failed=0,maxNE=0,rareLevels=0,treatKinds={0:0,1:0,2:0};
  for(let lv=0;lv<26;lv++){
   await pg.evaluate((n,s)=>__mh.start(n,s),lv,seed+lv*17);
   await sleep(20);
   const before=await pg.evaluate(()=>({NE:__mh.NE,left:__mh.L.left,rares:__mh.L.rares,maxS:__mh.L.maxS,tg:__mh.L.tg,r0:+__mh.hole.r.toFixed(1),treat:__mh.L.treat,seed:__mh.L.seed}));
   if(before.NE>maxNE)maxNE=before.NE;
   if(before.rares)rareLevels++;
   if(before.treat)treatKinds[before.treat.k]=(treatKinds[before.treat.k]||0)+1;
   if(before.NE>280){res.errors.push('L'+(lv+1)+' seed '+seed+' over cap '+before.NE);failed++;}
   const cleared=await pg.evaluate(()=>__mh.clear());
   const after=await pg.evaluate(()=>{
    const es=__mh.E.slice(0,__mh.NE);
    return {left:__mh.L.left,allEaten:es.every(e=>!e.alive||e.fall),finalR:+__mh.hole.rt.toFixed(1)};
   });
   await pg.evaluate(()=>__mh.finish());
   const win=await pg.evaluate(()=>({state:__mh.state,stars:__mh.L.stars,worldDone:__mh.L.worldDone,newRw:__mh.L.newRw,rw:__mh.P.rw.slice()}));
   const ok=!cleared.stuck&&after.allEaten&&win.state==='win'&&before.NE<=280;
   if(!ok){failed++;res.errors.push('clear fail L'+(lv+1)+' seed '+seed+' '+JSON.stringify({cleared,after,win,NE:before.NE}));}
  }
  const rewards=await pg.evaluate(()=>({rw:__mh.P.rw.slice(),owned:__mh.P.owned.slice()}));
  const allRw=rewards.rw.every(v=>v===1);
  if(!allRw)res.errors.push('world rewards missing after seed '+seed+' '+JSON.stringify(rewards.rw));
  const row={seed,failed,maxNE,rareLevels,treatKinds,allRw,ownedRewardSkins:rewards.owned.slice(8)};
  res.clears.push(row);
  console.log('CLEAR',JSON.stringify(row));
 }

 // world rewards still unlock the right skins
 res.rewards=await pg.evaluate(()=>({rw:__mh.P.rw.slice(),owned:__mh.P.owned.slice(),skin:__mh.P.skin}));

 // leftover glow + helper arrow still work on Farmyard after reward
 await pg.evaluate(()=>{__mh.P.rw=[1,1,1,1,1,1,1,1,1,1];__mh.P.owned=[1,1,1,1,1,1,1,1,1,1,1,1,1,1];});
 await pg.evaluate(()=>__mh.start(24,50));
 await sleep(60);
 res.glow=await pg.evaluate(()=>{const r=__mh.clear(3);return {left:__mh.L.left,arrow:__mh.L.arrow,rw8:__mh.P.rw[8],clear:r};});
 await sleep(200);
 await pg.screenshot({path:OUT+'glow-arrow-farm.png'});
 if(!(res.glow.left===3&&res.glow.arrow>=0))res.errors.push('arrow/glow failed '+JSON.stringify(res.glow));

 // ---------- frame timing at 6 iPad sizes ----------
 res.sizes=[];
 const sizes=[[1024,768],[768,1024],[1180,820],[820,1180],[1366,1024],[1024,1366]];
 for(const [W,H] of sizes)for(const lv of [4,21]){
  await pg.setViewport({width:W,height:H,deviceScaleFactor:2});
  await pg.evaluate(()=>localStorage.removeItem('mollyHoleFresh1Run'));
  await pg.reload({waitUntil:'load'});await sleep(350);
  await pg.evaluate(n=>__mh.start(n,777),lv);
  await sleep(80);
  await pg.evaluate(()=>{__mh.speed=1;__mh.PERF.n=0;__mh.PERF.i=0;});
  await pg.mouse.move(W/2,H/2);await pg.mouse.down();
  for(let i=0;i<50;i++){await pg.mouse.move(W/2+80*Math.cos(i/9),H/2+80*Math.sin(i/9),{steps:2});await sleep(80);}
  await pg.mouse.up();
  const s=await stats(pg);
  const row={size:W+'x'+H,level:lv+1,objects:await pg.evaluate(()=>__mh.NE),...s};
  res.sizes.push(row);
  console.log('SIZE',JSON.stringify(row));
  if(lv===21)await pg.screenshot({path:OUT+`size-${W}x${H}-level22.png`});
 }

 // ---------- local offline play ----------
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.evaluate(()=>localStorage.removeItem('mollyHoleFresh1Run'));
 await pg.reload({waitUntil:'load'});await sleep(300);
 // local server is http so no SW; prove play needs no network once loaded
 await pg.setOfflineMode(true);
 res.offline=await pg.evaluate(()=>{try{__mh.start(0,111);return {state:__mh.state,ok:true,NE:__mh.NE,seed:__mh.L.seed};}catch(e){return {ok:false,err:String(e)};}});
 if(res.offline.ok){
  await sleep(80);
  await pg.mouse.move(590,410);await pg.mouse.down();await pg.mouse.move(670,400,{steps:5});await sleep(400);await pg.mouse.up();
  res.offline.play=await pg.evaluate(()=>({state:__mh.state,left:__mh.L.left,NE:__mh.NE}));
  await pg.screenshot({path:OUT+'offline-play.png'});
 }
 await pg.setOfflineMode(false);
 if(!res.offline.ok)res.errors.push('offline load failed '+JSON.stringify(res.offline));
 console.log('OFFLINE',JSON.stringify(res.offline));

 fs.writeFileSync(OUT+'results.json',JSON.stringify(res,null,1));
 console.log('SUMMARY',JSON.stringify({errors:res.errors,variety:res.variety,resume:{seedOk:res.resume&&res.resume.seedOk,leftOk:res.resume&&res.resume.leftOk,sigOk:res.resume&&res.resume.sigOk},clears:res.clears,found:res.found,glow:res.glow,offline:res.offline,nSizes:res.sizes.length}));
 await b.close();
 if(res.errors.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
