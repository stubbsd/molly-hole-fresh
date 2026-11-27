const p=require('/tmp/pt/node_modules/puppeteer-core'),fs=require('fs');
const dir='/workspace/molly-hole-game-fresh/mockups/worlds-v2/';
const src=fs.readFileSync(dir+'lib.js','utf8')
  +fs.readFileSync(dir+'sprites.js','utf8')
  +fs.readFileSync(dir+'scenes.js','utf8');
const scenes=[
  ['dino','1-dinosaur-land'],
  ['sweet','2-sweet-shop-land'],
  ['jungle','3-jungle'],
  ['north','4-north-pole'],
  ['farm','5-farmyard'],
  ['fair','6-fairground'],
  ['worldmap','7-world-map-10'],
  ['globe','8-globe-10'],
];
(async()=>{
  const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  for(const [fn,name] of scenes){
    const pg=await b.newPage();
    pg.on('pageerror',e=>console.log('ERR',name,e.message));
    pg.on('console',m=>{if(m.type()==='error')console.log('PAGE',name,m.text());});
    await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
    await pg.setContent(`<!doctype html><html><body style="margin:0;background:#000"><canvas id=c width=2360 height=1640 style="width:1180px;height:820px"></canvas>
      <script>${src};x=document.getElementById('c').getContext('2d');x.scale(2,2);x.lineJoin='round';x.lineCap='round';${fn}();</script>
    `,{waitUntil:'load'});
    await new Promise(r=>setTimeout(r,40));
    const path=dir+name+'.png';
    await pg.screenshot({path,clip:{x:0,y:0,width:1180,height:820}});
    console.log('wrote',name,fs.statSync(path).size);
    await pg.close();
  }
  await b.close();
})().catch(e=>{console.error(e);process.exit(1);});
