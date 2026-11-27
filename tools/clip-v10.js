const p=require('/tmp/pt/node_modules/puppeteer-core');
const fs=require('fs');
const {execSync}=require('child_process');
const URL=process.env.URL||'http://127.0.0.1:8931/';
const OUT=require('path').join(__dirname,'../proof/v10')+require('path').sep;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync('/tmp/frames-v10',{recursive:true});
fs.rmSync('/tmp/frames-v10',{recursive:true,force:true});
fs.mkdirSync('/tmp/frames-v10');

(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist']});
 const pg=await b.newPage();
 pg.on('pageerror',e=>console.log('PAGEERR',e.message));
 await pg.setViewport({width:1180,height:820,deviceScaleFactor:2});
 await pg.goto(URL,{waitUntil:'load'});
 await pg.evaluate(()=>localStorage.clear());
 await pg.reload({waitUntil:'load'});
 await sleep(400);
 // seed 4242, jump to just before a car reaches a red at the south-east junction
 await pg.evaluate(()=>{
  __mh.start(0,4242);
  __mh.speed=0;
  __mh.tick(Math.round(9.4*120));
  // park the hole on the grass beside the south road, looking at the lights and some open ground
  __mh.hole.x=1220; __mh.hole.y=1188; __mh.hole.r=30; __mh.hole.rt=30;
  __mh.speed=1;
 });
 await sleep(80);
 await pg.screenshot({path:OUT+'clip-start-junction.png'});

 const c=await pg.target().createCDPSession();
 let n=0; const ts=[];
 c.on('Page.screencastFrame',async f=>{
  fs.writeFileSync(`/tmp/frames-v10/${String(n).padStart(5,'0')}.jpg`,Buffer.from(f.data,'base64'));
  ts.push(f.metadata.timestamp); n++;
  c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
 });
 await c.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:1});
 await sleep(10000);
 await c.send('Page.stopScreencast');
 await sleep(200);
 await pg.screenshot({path:OUT+'clip-end-junction.png'});

 // also a still of animals roaming in the central park
 await pg.evaluate(()=>{
  __mh.start(0,4242);
  __mh.speed=0;
  __mh.tick(Math.round(4*120));
  __mh.hole.x=980; __mh.hole.y=700; __mh.hole.r=30; __mh.hole.rt=30;
  __mh.speed=1;
 });
 await sleep(80);
 await pg.screenshot({path:OUT+'animals-roaming-park.png'});
 await b.close();

 const dur=ts.length>1?(ts[ts.length-1]-ts[0]):10;
 const fps=Math.max(15,Math.round(n/Math.max(0.5,dur)));
 console.log('frames',n,'dur',dur.toFixed(2),'fps',fps);
 execSync(`ffmpeg -y -loglevel error -framerate ${fps} -i /tmp/frames-v10/%05d.jpg -c:v libx264 -pix_fmt yuv420p -vf "scale=1180:820" -r 30 ${OUT}roam-and-lights.mp4`);
 console.log('wrote',OUT+'roam-and-lights.mp4',fs.statSync(OUT+'roam-and-lights.mp4').size);
})().catch(e=>{console.error(e);process.exit(1);});
