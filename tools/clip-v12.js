// short clip: 10-stop map, then Town play (size variety, uncluttered, roaming)
const p=require('/tmp/pt/node_modules/puppeteer-core');
const fs=require('fs');
const {execSync}=require('child_process');
const URL=process.env.URL||'http://127.0.0.1:8931/';
const OUT=require('path').join(__dirname,'../proof/v12')+require('path').sep;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FR='/tmp/frames-v12';
fs.rmSync(FR,{recursive:true,force:true});
fs.mkdirSync(FR,{recursive:true});
fs.mkdirSync(OUT,{recursive:true});

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const pg=await b.newPage();
 pg.on('pageerror',e=>console.log('PAGEERR',e.message));
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 const c=await pg.target().createCDPSession();
 let n=0; const ts=[];
 c.on('Page.screencastFrame',async f=>{
  fs.writeFileSync(`${FR}/${String(n).padStart(5,'0')}.jpg`,Buffer.from(f.data,'base64'));
  ts.push(f.metadata.timestamp); n++;
  c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
 });
 await c.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:1});
 // linger on the 10-stop map
 await sleep(2500);
 // start Town and wander
 await pg.evaluate(()=>{
  __mh.start(0,4242);
  __mh.speed=1;
  __mh.hole.x=980; __mh.hole.y=720;
 });
 await sleep(200);
 // drag the hole gently around the park
 const u=Math.min(1180/1024,820/768);
 await pg.mouse.move(700,520);
 await pg.mouse.down();
 await pg.mouse.move(860,500,{steps:12});
 await sleep(3500);
 await pg.mouse.move(740,600,{steps:10});
 await sleep(3500);
 await pg.mouse.up();
 await sleep(800);
 await c.send('Page.stopScreencast');
 await sleep(200);
 await pg.screenshot({path:OUT+'clip-end-town.png'});
 await b.close();

 const dur=ts.length>1?(ts[ts.length-1]-ts[0]):10;
 const fps=Math.max(15,Math.round(n/Math.max(0.5,dur)));
 console.log('frames',n,'dur',dur.toFixed(2),'fps',fps);
 execSync(`ffmpeg -y -loglevel error -framerate ${fps} -i ${FR}/%05d.jpg -c:v libx264 -pix_fmt yuv420p -vf "scale=1180:820" -r 30 ${OUT}map-and-town.mp4`);
 console.log('wrote',OUT+'map-and-town.mp4',fs.statSync(OUT+'map-and-town.mp4').size);
})().catch(e=>{console.error(e);process.exit(1);});
