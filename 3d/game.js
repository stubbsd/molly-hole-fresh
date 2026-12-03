'use strict';
// Molly Hole 3D — test build at /3d/. Does not touch the live 2D game or its saves.
(function(){
const THREE=window.THREE;
const O='#2b2140',OI=0x2b2140,TAU=Math.PI*2,FONT='Arial Rounded MT Bold,Arial,sans-serif';
const WW=2048,WD=1280,WH=1280,STEP=1/120,MAX_ITEMS=100,MAXE=280,SPIN=1.3;
const cv=document.getElementById('c'), ui=document.getElementById('ui'), uix=ui.getContext('2d',{alpha:true});
if(!uix.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};
const SKINS=[['#3a1a6b','#fff',0],['#e9584e','#ffd23f',50],['#1f6fd1','#bfe8ff',100],['#1d8a5a','#a8f0a0',150],['#c2357e','#ffd1e8',200],['#222222','#ffd23f',250],['#7a4a2a','#ffb54f',300],['#103a6b','#ffffff',400]];
function dark(h){const n=parseInt(h.slice(1),16),f=v=>Math.round(v*.48).toString(16).padStart(2,'0');return '#'+f(n>>16)+f((n>>8)&255)+f(n&255);}
SKINS.forEach(s=>s.push(dark(s[0])));
SKINS.push(['#1d2246','#a78bfa',-1,'#0e1123','g'],['#d9a400','#fff3a0',-1,'#7a5c00','b'],['#c47a18','#ffd84a',-1,'#7a4a10','a'],['#1d5a30','#7ee07a',-1,'#0e3018','l'],['#3a6a9a','#e8f4ff',-1,'#1a3a58','s'],['#8a2070','#ffd84a',-1,'#4a1040','c']);
function hex(h){return parseInt(String(h).replace('#',''),16);}

const SK='mollyHole3d1',RK='mollyHole3d1Run';
let P={coins:0,stars:[0,0,0,0,0,0,0,0,0,0],skin:0,owned:[1,0,0,0,0,0,0,0],gift:0,rw:[0,0,0,0,0,0,0,0,0,0],v:12};
try{const s=JSON.parse(localStorage.getItem(SK));if(s)Object.assign(P,s);}catch(e){}
while(P.owned.length<14)P.owned.push(0);if(!Array.isArray(P.rw))P.rw=[0,0,0,0];while(P.rw.length<10)P.rw.push(0);
while(P.stars.length<10)P.stars.push(0);if(P.stars.length>10)P.stars=P.stars.slice(0,10);
if(P.rw[1])P.owned[8]=1;if(P.rw[3])P.owned[9]=1;if(P.rw[4])P.owned[10]=1;if(P.rw[6])P.owned[11]=1;if(P.rw[7])P.owned[12]=1;if(P.rw[9])P.owned[13]=1;if(!(P.skin>=0&&P.skin<14&&P.owned[P.skin]))P.skin=0;
function saveP(){try{localStorage.setItem(SK,JSON.stringify(P));}catch(e){}}

const PAL=[
  {g:0x8fd16a,g2:0x82c65e,road:0x5b5f73,curb:0xd9d4c7,sky:0x7fd0f0,fog:0x9fe0c0},
  {g:0xb9b3d6,g2:0xa7a0cc,road:0x262b5e,curb:0xffd84a,sky:0x1a1a3a,fog:0x2a2a50},
  {g:0x9fe08f,g2:0x8fd47f,road:0xffe6b0,curb:0xffffff,sky:0xc8b8ff,fog:0xd8c8ff},
  {g:0x3f8fd0,g2:0x2f7fc0,road:0x8fc8f0,curb:0xe6f6ff,sky:0x0d3a6a,fog:0x1f5a8a},
  {g:0xe8d48a,g2:0xdcc07a,road:0xd4b479,curb:0xc4a056,sky:0xffe6c0,fog:0xf0d8a8},
  {g:0xffd0e0,g2:0xffb7d5,road:0xff9bd2,curb:0xfff0f6,sky:0xffe0ef,fog:0xffd8e8},
  {g:0x5cb86a,g2:0x4caa5a,road:0x7a5a32,curb:0xc4a056,sky:0x8fd16a,fog:0x6cb87a},
  {g:0xe8f2ff,g2:0xd0e4f8,road:0xcfd8e6,curb:0xffffff,sky:0x9bb8d8,fog:0xd8e8f8},
  {g:0xc8e878,g2:0xb8d868,road:0xc9a24a,curb:0x8a5a32,sky:0xc8e8ff,fog:0xc8e090},
  {g:0xffc878,g2:0xf0b868,road:0xff6b6b,curb:0xffd84a,sky:0xffe0b0,fog:0xffd090}
];
const WN=['Town','Space','Magical','Undersea','Dinosaur Land','Sweet Shop','Jungle','North Pole','Farmyard','Fairground'];
const WCOL=['#8fd16a','#2a2f6b','#d9c8ff','#1f6fb0','#e6c86e','#ffb7d5','#5cb86a','#e8f2ff','#c8e878','#ffc878'];
const WLIP=['#5fae4a','#151a40','#a78bfa','#124a7a','#c4a040','#e878a8','#3a8a48','#a8c8e0','#8ab048','#e09840'];
const RWCOL=['#8fd16a','#3a3f8b','#d9c8ff','#1f6fb0','#e6c86e','#ffb7d5','#5cb86a','#d0e4f8','#c8e878','#ffc878'];
const RWNAME=['Twice as big','Galaxy rocket','Little magnet','Golden hole','Amber hole','Sprinkle cheer','Leafy hole','Snowflake hole','Glowing leftovers','Carnival lights'];
const GL=[['#8fd16a','#5c7a50'],['#3a3f8b','#3a3d55'],['#d9c8ff','#77708a'],['#4a90e2','#4a5a6a'],['#e6c86e','#8a7a40'],['#ffb7d5','#8a6070'],['#5cb86a','#3a5a40'],['#e8f2ff','#6a7a88'],['#c8e878','#5a6a40'],['#ffc878','#8a6a40']];
const LAND=new Set(['house','shop','bandstand','castle','tower','barn','silo','workshop','igloo','ferris','carousel','skelter','tent','temple','treehouse','volcano','shipwreck','palace','station','planet','gingerbread','moonbase','farmhouse','stables','coralcastle','submarine','satellite','rocket']);
const ROAM=new Set(['person','alien','cat','dog','sheep','pig','cow','chick','penguin','dino','longneck','elephant','giraffe','whale','fish']);
const SLOW=new Set(['cow','elephant','longneck','whale','tractor']);
const ROAD=new Set(['car','bus','emergency','van']);
const TRACK=new Set(['rocket','tractor','submarine']);

// ---------- Three.js ----------
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=false;
renderer.setClearColor(0x7fd0f0,1);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(40,1,8,8000);
const _look=new THREE.Vector3(),_wp=new THREE.Vector3();
const GEO={
  box:new THREE.BoxGeometry(1,1,1),
  cyl:new THREE.CylinderGeometry(1,1,1,10),
  sph:new THREE.SphereGeometry(1,10,10),
  cone:new THREE.ConeGeometry(1,1,8),
  circle:new THREE.CircleGeometry(1,20)
};
const MATS=new Map();
function mat(color,opts){
  if(opts&&(opts.transparent||opts.opacity!=null||opts.depthWrite===false))return new THREE.MeshLambertMaterial({color,...opts});
  const k=color|0;
  let m=MATS.get(k); if(m)return m;
  m=new THREE.MeshLambertMaterial({color:k}); MATS.set(k,m); return m;
}
function mesh(geo,color,opts){const m=new THREE.Mesh(geo,mat(color,opts));m.castShadow=false;m.receiveShadow=false;return m;}
function box(w,h,d,color){const m=mesh(GEO.box,color);m.scale.set(w,h,d);return m;}
function cyl(rad,h,color,seg=10){const m=mesh(GEO.cyl,color);m.scale.set(rad,h,rad);return m;}
function sph(rad,color,seg=10){const m=mesh(GEO.sph,color);m.scale.setScalar(rad);return m;}
function cone(rad,h,color,seg=8){const m=mesh(GEO.cone,color);m.scale.set(rad,h,rad);return m;}
function group(){return new THREE.Group();}
const matBlob=new THREE.MeshBasicMaterial({color:0x1a1020,transparent:true,opacity:0.28,depthWrite:false});

function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function randSeed(){return (Math.random()*0x100000000)>>>0;}
function shuf(a,r){for(let i=a.length-1;i>0;i--){const j=(r()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,r){return a[(r()*a.length)|0];}
let r=rng(4242);

const E=[];for(let i=0;i<MAXE;i++)E.push({t:0,v2:0,kind:'',mesh:null,shadow:null,lamp:null,x:0,y:0,s:0,c:0,alive:0,fall:0,fx:0,fy:0,mv:0,a:0,b:0,v:0,ph:0,hb:0,rare:0,rot:0,sc:1,pi:null,ps:0,off:0,ang:0,spd:0,wob:0,j:0,grp:0,baseScale:1});
let NE=0,maxS=0,boxes=[];
const L={n:0,w:0,tg:58,t:0,earned:0,gain:.5,winT:0,done:0,left:0,total:0,par:70,seed:0,maxS:0,treat:null,hint:-1,hintT:0,arrow:-1,rares:0,stars:0,worldDone:0,newRw:0};
const hole_={x:980,y:640,r:30,rt:30};
let holeMesh=null,rimSpin=null,holeDark=null,holeInnerM=null;

function coinsFor(kind,s){if(kind==='person')return 1;if(s>=50)return 5;if(s>=32)return 3;if(s>=16)return 2;return 1;}
function stamp(g,kind,size,x,z,rot){
  if(NE>=MAX_ITEMS)return null;
  const s=Math.max(6,size|0);
  const e=E[NE++];
  e.t=kind==='person'?0:kind==='light'?8:7;e.kind=kind;e.v2=0;
  e.x=x;e.y=z;e.s=s;e.c=coinsFor(kind,s);e.alive=1;e.fall=0;e.mv=0;e.rare=0;e.sc=1;e.baseScale=1;
  e.rot=rot||0;e.hb=s*0.5;e.pi=null;e.ps=0;e.off=0;e.ang=0;e.spd=0;e.wob=0;e.j=0;e.grp=0;
  e.mesh=g;g.userData.e=e;
  g.position.set(x,0,z);if(rot)g.rotation.y=rot;
  const sh=new THREE.Mesh(GEO.circle,matBlob);sh.rotation.x=-Math.PI/2;sh.position.y=0.18;sh.scale.set(s*0.85,s*0.85,1);sh.renderOrder=1;g.add(sh);e.shadow=sh;
  if(g.userData.lamp)e.lamp=g.userData.lamp;
  scene.add(g);
  const hw=Math.max(10,s*0.7);boxes.push([x-hw,z-hw,x+hw,z+hw]);
  if(s>maxS)maxS=s;
  return g;
}
function free(x,z,s){
  const p=s*0.75;if(x<p||z<p||x>WW-p||z>WD-p)return false;
  if(onRoad(x,z,Math.max(10,s*0.45)))return false;
  for(const b of boxes)if(x<b[2]+6&&x>b[0]-6&&z<b[3]+6&&z>b[1]-6)return false;
  return true;
}
function place(s,tries){
  for(let i=0;i<(tries||40);i++){const x=80+r()*(WW-160),z=80+r()*(WD-160);if(free(x,z,s))return [x,z];}
  return null;
}

// ---------- paths (same rules as v12) ----------
let PATHS=[],JUNCTS=[];
function bez4(a,c1,c2,b,t){const u=1-t,uu=u*u,u3=uu*u,tt=t*t,t3=tt*t;return[u3*a[0]+3*uu*t*c1[0]+3*u*tt*c2[0]+t3*b[0],u3*a[1]+3*uu*t*c1[1]+3*u*tt*c2[1]+t3*b[1]];}
function smooth(points,bend){const out=[points[0]];for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,bulge=bend*(i%2?1:-1);
  const c1=[a[0]+dx*.35+nx*bulge,a[1]+dy*.35+ny*bulge],c2=[a[0]+dx*.65-nx*bulge*.45,a[1]+dy*.65-ny*bulge*.45],n=Math.max(8,Math.ceil(L/28));
  for(let k=1;k<=n;k++)out.push(bez4(a,c1,c2,b,k/n));}return out;}
function bakePath(pts,w){const seg=[];let acc=0;for(let i=0;i<pts.length-1;i++){const dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],len=Math.hypot(dx,dy)||1;seg.push({x:pts[i][0],y:pts[i][1],dx,dy,len,acc,nx:-dy/len,ny:dx/len});acc+=len;}return{pts,w,seg,len:acc};}
function pathAt(P,s){let d=((s%P.len)+P.len)%P.len,i=0;for(;i<P.seg.length-1&&d>P.seg[i].acc+P.seg[i].len;i++){}const sg=P.seg[i],t=(d-sg.acc)/sg.len;return{x:sg.x+sg.dx*t,y:sg.y+sg.dy*t,ang:Math.atan2(sg.dy,sg.dx),nx:sg.nx,ny:sg.ny};}
let RMASK=null,RMS=16,RMX=0,RMY=0;
function bakeMask(){RMX=(WW/RMS)|0;RMY=(WH/RMS)|0;RMASK=new Uint8Array(RMX*RMY);
  for(const P of PATHS){const rad=P.w/2+10;for(const sg of P.seg){const steps=Math.ceil(sg.len/8);for(let i=0;i<=steps;i++){const t=i/steps,x=sg.x+sg.dx*t,y=sg.y+sg.dy*t,i0=Math.max(0,((x-rad)/RMS)|0),i1=Math.min(RMX-1,((x+rad)/RMS)|0),j0=Math.max(0,((y-rad)/RMS)|0),j1=Math.min(RMY-1,((y+rad)/RMS)|0);
    for(let iy=j0;iy<=j1;iy++)for(let ix=i0;ix<=i1;ix++){const cx=ix*RMS+RMS/2,cy=iy*RMS+RMS/2;if((cx-x)*(cx-x)+(cy-y)*(cy-y)<=rad*rad)RMASK[iy*RMX+ix]=1;}}}}
}
function onRoad(x,y,pad){if(!RMASK)return false;const rad=Math.ceil((pad||0)/RMS),ix=(x/RMS)|0,iy=(y/RMS)|0;for(let j=iy-rad;j<=iy+rad;j++)for(let i=ix-rad;i<=ix+rad;i++){if(i<0||j<0||i>=RMX||j>=RMY)continue;if(RMASK[j*RMX+i])return true;}return false;}
function nearJunc(x,y,d){for(const j of JUNCTS)if((x-j.x)*(x-j.x)+(y-j.y)*(y-j.y)<d*d)return true;return false;}
function pathLoop(P){const a=P.pts[0],b=P.pts[P.pts.length-1];return Math.hypot(a[0]-b[0],a[1]-b[1])<40;}
function pathThrough(P){const off=p=>p[0]<40||p[0]>WW-40||p[1]<40||p[1]>WH-40;return off(P.pts[0])&&off(P.pts[P.pts.length-1]);}
function ahead(from,to,dir,len,loop){if(loop){let d=((to-from)*dir)%len;if(d<0)d+=len;return d;}const d=(to-from)*dir;return d>0?d:1e9;}
function addPath(points,w,bend,kind){const P=bakePath(smooth(points,bend),w);P.kind=kind||'track';P.loop=pathLoop(P);PATHS.push(P);}
function linkJunctions(){for(const J of JUNCTS){J.arms=[];PATHS.forEach((P,pi)=>{let best=1e9,bs=0,bang=0;for(let s=0;s<P.len;s+=8){const q=pathAt(P,s),d=(q.x-J.x)*(q.x-J.x)+(q.y-J.y)*(q.y-J.y);if(d<best){best=d;bs=s;bang=q.ang;}}
  if(best<65*65)J.arms.push({pi,s:bs,ang:bang,group:0});});
  if(J.arms.length){const a0=J.arms[0].ang;J.arms.forEach(a=>{const d=Math.abs(Math.atan2(Math.sin(a.ang-a0),Math.cos(a.ang-a0))),fold=Math.min(d,Math.PI-d);a.group=fold<Math.PI/4?0:1;});}}
}
function juncPhase(J,grp){const ph=((L.t+(J.fx||0))%10+10)%10;if(grp===0)return ph<4?2:ph<5?1:0;return(ph>=5&&ph<9)?2:ph>=9?1:0;}
function roamInit(e,rr,slow){e.mv=3;e.pi=null;e.rot=0;e.ang=rr()*TAU;e.spd=(slow?11:e.s>40?13:e.s>20?20:26)+rr()*10;e.wob=rr()*TAU;}
function putOnPath(e,pi,off,ps,v){e.mv=1;e.pi=pi;e.off=off;e.ps=ps;e.v=v;const q=pathAt(PATHS[pi],ps);e.x=q.x+q.nx*off;e.y=q.y+q.ny*off;e.rot=q.ang+(v<0?Math.PI:0);}
function nudgeHoleOffRoad(){const need=(hole_.r||30)+48;if(!onRoad(hole_.x,hole_.y,need))return;for(let rad=24;rad<240;rad+=16){for(let a=0;a<16;a++){const x=hole_.x+Math.cos(a*TAU/16)*rad,y=hole_.y+Math.sin(a*TAU/16)*rad;if(x>80&&x<WW-80&&y>80&&y<WH-80&&!onRoad(x,y,need)){hole_.x=x;hole_.y=y;return;}}}}

function buildPaths(n,rr){const w=worldOf(n);
 function addJ(x,y,amt){const j={x:x+(rr()-.5)*amt,y:y+(rr()-.5)*amt,fx:rr()*10,arms:[]};JUNCTS.push(j);return[j.x,j.y];}
 function layout(amt){PATHS.length=0;JUNCTS.length=0;
  if(w===0){const kind='road',NW=addJ(200,360,amt),NE=addJ(1200,250,amt),SW=addJ(280,980,amt),SE=addJ(1380,1100,amt);
   addPath([[-80,300],NW,[500,280],[820,340],NE,[1550,330],[2120,280]],108,70,kind);
   addPath([[-80,1080],SW,[620,1120],[1000,980],SE,[1750,980],[2120,1080]],108,80,kind);
   addPath([NW,[140,620],SW],100,50,kind);
   addPath([NE,[1320,480],[1180,720],[1380,900],SE],100,55,kind);}
  else if(w===1){const A=addJ(700,400,amt),B=addJ(1200,700,amt);
   addPath([[-80,560],[280,420],A,[1000,300],B,[1600,520],[2120,400]],90,95,'track');
   addPath([[200,1320],[500,1000],A,[600,200],[900,-20]],84,70,'track');
   addPath([B,[1400,980],[1700,1100],[2000,900],[2120,1000]],84,60,'track');}
  else if(w===2){const A=addJ(850,420,amt),C=addJ(1450,600,amt),D=addJ(1100,900,amt);
   addPath([[-80,500],[300,400],[600,560],A,[1100,500],C,[1800,720],[2120,560]],92,70,'track');
   addPath([[400,-40],[900,200],[1300,320],[1600,180],[1800,400],C],86,70,'track');
   addPath([[200,1320],[500,1100],[800,1000],D,[1280,720],C],86,55,'track');
   addPath([D,[1400,1080],[1700,1240]],80,50,'track');}
  else if(w===3){const A=addJ(780,480,amt),B=addJ(1260,760,amt);
   addPath([[-80,640],[320,500],A,[1040,360],B,[1680,620],[2120,520]],94,80,'track');
   addPath([[150,1320],[480,1040],A,[900,200],[1200,-20]],86,70,'track');
   addPath([B,[1500,1040],[1800,1180],[2120,980]],86,55,'track');}
  else if(w===4){const A=addJ(240,520,amt),B=addJ(520,880,amt),C=addJ(1320,880,amt);
   addPath([[-80,680],A,B,[800,960],[1100,920],C,[1680,740],[2120,800]],88,80,'track');
   addPath([A,[160,740],[300,980],[120,1120],[400,1320]],84,60,'track');
   addPath([B,[640,500],[860,280],[1240,300],[1580,440],[2000,220]],80,70,'track');
   addPath([C,[1220,700],[1480,540],[1760,660]],80,45,'track');}
  else if(w===5){const A=addJ(800,400,amt),C=addJ(1480,580,amt),D=addJ(1080,920,amt);
   addPath([[-80,460],[280,380],[560,520],A,[1120,480],C,[1820,700],[2120,540]],90,75,'track');
   addPath([[360,-40],[880,180],[1280,300],[1680,160],[1860,380],C],84,65,'track');
   addPath([[180,1320],[480,1120],[760,1020],D,[1260,740],C],84,55,'track');}
  else if(w===6){const A=addJ(260,540,amt),B=addJ(540,860,amt),C=addJ(1360,900,amt);
   addPath([[-80,700],A,B,[820,980],[1140,940],C,[1700,760],[2120,820]],88,85,'track');
   addPath([A,[160,760],[340,980],[140,1140],[420,1320]],84,60,'track');
   addPath([B,[680,520],[900,280],[1280,260],[1620,400],[2040,200]],80,70,'track');
   addPath([C,[1240,700],[1500,540],[1780,680]],80,45,'track');}
  else if(w===7){const A=addJ(300,500,amt),B=addJ(1280,860,amt);
   addPath([[-80,620],A,[700,400],[1100,500],B,[1700,700],[2120,560]],90,80,'track');
   addPath([[200,1320],[500,1100],A,[900,200],[1200,-20]],84,70,'track');
   addPath([B,[1500,1100],[1800,1200],[2120,980]],84,55,'track');}
  else if(w===8){const A=addJ(250,500,amt),B=addJ(500,820,amt),C=addJ(1300,860,amt);
   addPath([[-80,700],A,B,[700,920],[1000,900],C,[1600,780],[2120,820]],88,80,'track');
   addPath([A,[180,720],[320,900],[150,1100],[400,1320]],84,60,'track');
   addPath([B,[600,500],[800,300],[1200,280],[1500,420],[1880,240],[2120,200]],80,70,'track');
   addPath([C,[1200,700],[1400,560],[1700,680]],80,45,'track');}
  else{const A=addJ(400,400,amt),B=addJ(1600,700,amt);
   addPath([A,[800,300],[1300,360],B,[1300,1000],[700,1100],[400,800],A],88,60,'track');
   addPath([[-80,640],[200,700],A,[900,200],[1300,-20]],80,50,'track');
   addPath([B,[1800,900],[2120,980]],80,40,'track');}
 }
 layout(w===0?32:48);bakeMask();
 if(onRoad(980,640,110)){layout(0);bakeMask();}
 linkJunctions();}

function worldOf(n){return Math.max(0,Math.min(9,n|0));}
function isWorldLast(n){return true;}
function pickTreat(seed){const rr=rng(seed^0x51EDC0DE),roll=rr();
 if(roll<.4)return {k:0,n:rr()<.5?5:rr()<.75?8:12,sk:-1};
 const locked=[];for(let i=1;i<8;i++)if(!P.owned[i])locked.push(i);
 if(roll<.7&&locked.length)return {k:1,n:0,sk:pick(locked,rr)};
 return {k:2,n:6,sk:-1};}

const HOLE_RING=[[760,820],[1200,820],[700,540],[1260,540],[880,900],[1080,420],[640,740],[1320,740],[820,700],[1140,700],[980,900],[980,400],[600,600],[1360,600],[740,980],[1220,980]];
function placeLarge(fn,s,preferred){
  const dx=hole_.x-980,dz=hole_.y-640;
  const list=[...(preferred||[]).map(q=>[q[0]+dx,q[1]+dz]),...HOLE_RING.map(q=>[q[0]+dx,q[1]+dz])];
  for(const q of list){if(free(q[0],q[1],s)&&NE<MAX_ITEMS){const g=fn(q[0],q[1]);if(g)return g;}}
  const p=place(s,80);if(p)return fn(p[0],p[1]);return null;
}
function tryMany(fn,n,sizeHint){let c=0;for(let i=0;i<n*6&&c<n&&NE<MAX_ITEMS;i++){const p=place(sizeHint||16,20);if(!p)continue;if(fn(p[0],p[1]))c++;}return c;}
function fillSmall(kinds,until){until=Math.min(until,MAX_ITEMS);let guard=0;while(NE<until&&guard++<400){const fn=pick(kinds,r);const p=place(16,20);if(!p)continue;fn(p[0],p[1]);}}
function addRares(n){for(let i=0;i<n&&NE<MAX_ITEMS;i++){const p=place(12,20);if(p){const g=rare(p[0],p[1]);if(g&&g.userData.e){g.userData.e.rare=1;L.rares++;}}}}

function addRoof(g, w,d,h, y, color){
  // triangular prism along x
  const shape = new THREE.Shape();
  shape.moveTo(-w/2,0); shape.lineTo(0,h); shape.lineTo(w/2,0); shape.lineTo(-w/2,0);
  const geo = new THREE.ExtrudeGeometry(shape, {depth:d, bevelEnabled:false});
  geo.rotateX(-Math.PI/2);
  geo.translate(0,y,d/2);
  const m = new THREE.Mesh(geo, mat(color));
  m.castShadow = false; m.receiveShadow = true;
  g.add(m);
  return m;
}
function windows(g, w,h,d, y, cols, rows){
  const bw = Math.min(8, (w-8)/cols - 2), bh = Math.min(10, (h-8)/rows - 2);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const wx = -w/2 + 8 + i*((w-10)/cols) + bw/2;
    const wy = y + 6 + j*((h-8)/rows);
    const pane = box(bw, bh, 1.2, 0xbfe8ff);
    pane.position.set(wx, wy, d/2+0.4);
    pane.castShadow = false;
    g.add(pane);
  }
}
function door(g, d, y){
  const dd = box(8, 14, 1.4, 0x7a4a2a);
  dd.position.set(0, y, d/2+0.5);
  g.add(dd);
}

function house(x,z, opt){
  opt = opt || {};
  const w=opt.w||(54+r()*24), d=opt.d||(44+r()*18), h=opt.h||(32+r()*18);
  const wall=opt.wall||pick([0x2fae8e,0x3d8be0,0xe9584e,0xe95c9c,0x9a62d8,0xf39a2d,0xff7a6b],r);
  const roof=opt.roof||pick([0x43cba8,0x5aa7ff,0xff7a6b,0xff7cb8,0xb583f0,0xffb54f,0xc47a3a],r);
  const g=group();
  const body=box(w,h,d,wall); body.position.y=h/2; g.add(body);
  addRoof(g,w+3,d+3,14,h,roof);
  windows(g,w,h,d,6, Math.max(2,(w/16)|0), h>28?2:1);
  door(g,d,8);
  const size = Math.round(0.72*Math.max(w,d,h+16));
  return stamp(g,'house',size,x,z,opt.rot||0);
}

function shop(x,z,opt){
  opt=opt||{};
  const w=opt.w||70, d=opt.d||52, h=opt.h||36;
  const g=group();
  const body=box(w,h,d,opt.wall||0x2fae8e); body.position.y=h/2; g.add(body);
  addRoof(g,w+4,d+4,16,h,opt.roof||0x43cba8);
  windows(g,w,h,d,10,5,1);
  // awning
  const aw=box(w-4,3,8,0xffd23f); aw.position.set(0,h*0.62,d/2+4); g.add(aw);
  door(g,d,9);
  return stamp(g,'shop',Math.round(0.75*Math.max(w,d,h+16)),x,z,opt.rot||0);
}

function bandstand(x,z){
  const g=group();
  const base=cyl(22,4,0xffd23f,12); base.position.y=2; g.add(base);
  for(let i=0;i<6;i++){
    const p=cyl(1.6,16,0xfff3c8,6);
    const a=i*TAU/6; p.position.set(Math.cos(a)*16,10,Math.sin(a)*16); g.add(p);
  }
  const roof=cone(26,12,0xe9584e,8); roof.position.y=22; g.add(roof);
  return stamp(g,'bandstand',36,x,z,0);
}

function castle(x,z, big){
  const s=big?1.35:1;
  const w=90*s, d=80*s, h=46*s;
  const g=group();
  const keep=box(w,h,d,0xe6e8f2); keep.position.y=h/2; g.add(keep);
  addRoof(g,w+2,d+2,20*s,h,0x7b3fe4);
  windows(g,w,h,d,12, big?5:3, 2);
  // towers
  const tw=18*s, th=h+22*s;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(p=>{
    const t=cyl(tw/2,th,0xd9c8ff,10); t.position.set(p[0]*w/2,th/2,p[1]*d/2); g.add(t);
    const cap=cone(tw/2+2,14*s,0x7b3fe4,8); cap.position.set(p[0]*w/2,th+6*s,p[1]*d/2); g.add(cap);
  });
  const door=box(12*s,18*s,3,0x7a4a2a); door.position.set(0,10*s,d/2+1); g.add(door);
  return stamp(g,'castle',Math.round(0.5*Math.max(w,d,th+14)),x,z,0);
}

function tower(x,z, h){
  h=h||80;
  const g=group();
  const t=cyl(14,h,0xe6e8f2,10); t.position.y=h/2; g.add(t);
  const cap=cone(18,18,0x7b3fe4,8); cap.position.y=h+8; g.add(cap);
  for(let i=0;i<3;i++){const w=box(5,6,1.2,0xbfe8ff); w.position.set(0,20+i*18,14.2); g.add(w);}
  return stamp(g,'tower',Math.round(h*0.55),x,z,0);
}

function barn(x,z,opt){
  opt=opt||{};
  const w=opt.w||70, d=opt.d||48, h=opt.h||36;
  const g=group();
  const body=box(w,h,d,opt.wall||0xe9584e); body.position.y=h/2; g.add(body);
  addRoof(g,w+4,d+4,20,h,0xfff3c8);
  const door=box(16,20,1.6,0xfff3c8); door.position.set(0,10,d/2+0.6); g.add(door);
  // loft window
  const loft=box(10,8,1.2,0xbfe8ff); loft.position.set(0,h-6,d/2+0.5); g.add(loft);
  return stamp(g,'barn',Math.round(0.75*Math.max(w,d,h+20)),x,z,opt.rot||0);
}

function silo(x,z){
  const g=group();
  const t=cyl(14,50,0xe6e8f2,12); t.position.y=25; g.add(t);
  const cap=cone(16,12,0xe9584e,10); cap.position.y=56; g.add(cap);
  return stamp(g,'silo',40,x,z,0);
}

function workshop(x,z){
  const w=110, d=70, h=40;
  const g=group();
  const body=box(w,h,d,0xe9584e); body.position.y=h/2; g.add(body);
  addRoof(g,w+6,d+6,22,h,0x2fae8e);
  windows(g,w,h,d,12,6,1);
  const sign=box(36,10,1.4,0xffd23f); sign.position.set(0,h+6,d/2+1); g.add(sign);
  door(g,d,10);
  return stamp(g,'workshop',Math.round(0.75*Math.max(w,d,h+22)),x,z,0);
}

function igloo(x,z,s){
  s=s||1;
  const g=group();
  const dome=sph(18*s,0xe8f2ff,12); dome.scale.y=0.75; dome.position.y=12*s; g.add(dome);
  const tun=cyl(7*s,12*s,0xe8f2ff,8); tun.rotation.x=Math.PI/2; tun.position.set(0,6*s,16*s); g.add(tun);
  return stamp(g,'igloo',Math.round(28*s),x,z,0);
}

function ferris(x,z,s){
  s=s||1.5;
  const g=group();
  const h=50*s, rad=28*s;
  const stand=box(7*s,h,7*s,0xffd23f); stand.position.y=h/2; g.add(stand);
  const stand2=box(7*s,h,7*s,0xffd23f); stand2.position.set(0,h/2,-10*s); g.add(stand2);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(rad,2.6*s,8,20), mat(0xff6b6b));
  wheel.position.y=h; wheel.rotation.y=Math.PI/2; g.add(wheel);
  for(let i=0;i<8;i++){
    const a=i*TAU/8, cab=box(10*s,10*s,10*s,pick([0x4a90e2,0xffd23f,0x7ee07a,0xff6b6b],r));
    cab.position.set(0,h+Math.sin(a)*rad,Math.cos(a)*rad); g.add(cab);
  }
  return stamp(g,'ferris',Math.round(56*s),x,z,0);
}

function carousel(x,z,s){
  s=s||1.55;
  const g=group();
  const base=cyl(24*s,5,0xffd23f,12); base.position.y=2.5; g.add(base);
  const pole=cyl(2.4*s,32*s,0xe6e8f2,8); pole.position.y=16*s; g.add(pole);
  const roof=cone(30*s,16*s,0xff6b6b,8); roof.position.y=38*s; g.add(roof);
  for(let i=0;i<6;i++){
    const a=i*TAU/6, horse=box(6*s,10*s,4*s,pick([0x4a90e2,0xffd23f,0x7ee07a],r));
    horse.position.set(Math.cos(a)*16*s,10*s,Math.sin(a)*16*s); g.add(horse);
  }
  return stamp(g,'carousel',Math.round(40*s),x,z,0);
}

function skelter(x,z,s){
  s=s||1.3;
  const g=group();
  const t=cone(18*s,80*s,0xffffff,8); t.position.y=40*s; g.add(t);
  const stripe=new THREE.Mesh(new THREE.TorusGeometry(14*s,1.8*s,6,16), mat(0xe9584e));
  stripe.position.y=34*s; stripe.rotation.x=0.9; g.add(stripe);
  return stamp(g,'skelter',Math.round(48*s),x,z,0);
}

function tent(x,z,s,col){
  s=s||1.2; col=col||0xff6b6b;
  const g=group();
  const t=cone(34*s,46*s,col,8); t.position.y=24*s; g.add(t);
  const brim=cyl(36*s,5,0xfff3c8,10); brim.position.y=4; g.add(brim);
  return stamp(g,'tent',Math.round(42*s),x,z,0);
}

function bigtop(x,z){
  const g=group();
  const t=cone(58,72,0xe9584e,8); t.position.y=38; g.add(t);
  const mid=cone(40,28,0xfff3c8,8); mid.position.y=70; g.add(mid);
  const brim=cyl(62,6,0xffd23f,10); brim.position.y=5; g.add(brim);
  const flag=box(2,16,1,0x4a90e2); flag.position.y=92; g.add(flag);
  return stamp(g,'tent',64,x,z,0);
}

function funhouse(x,z){
  return house(x,z,{w:76,d:48,h:40,wall:0x7ee07a,roof:0xff6b6b});
}

function stall(x,z){
  const g=group();
  const body=box(28,18,20,0xffd23f); body.position.y=9; g.add(body);
  addRoof(g,32,24,12,18,0xe9584e);
  return stamp(g,'stall',24,x,z,r()*TAU);
}

function temple(x,z){
  const g=group();
  const base=box(70,10,70,0xc4a056); base.position.y=5; g.add(base);
  const mid=box(50,18,50,0xd4b479); mid.position.y=19; g.add(mid);
  const top=box(28,14,28,0xe8d48a); top.position.y=35; g.add(top);
  for(const p of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const c=cyl(4,28,0xc4a056,8); c.position.set(p[0]*28,14,p[1]*28); g.add(c);
  }
  return stamp(g,'temple',48,x,z,0);
}

function treehouse(x,z){
  const g=group();
  const trunk=cyl(6,40,0x8a5a32,8); trunk.position.y=20; g.add(trunk);
  const leaf=sph(22,0x2f9e44,10); leaf.position.y=42; g.add(leaf);
  const hut=box(24,16,20,0xc97a3a); hut.position.y=36; g.add(hut);
  addRoof(g,26,22,10,44,0x7a4a2a);
  return stamp(g,'treehouse',40,x,z,0);
}

function volcano(x,z,s){
  s=s||1;
  const g=group();
  const m=cone(50*s,70*s,0x7a4a2a,10); m.position.y=35*s; g.add(m);
  const crater=cyl(12*s,6*s,0xe9584e,10); crater.position.y=66*s; g.add(crater);
  const lava=cyl(8*s,4,0xffd23f,8); lava.position.y=68*s; g.add(lava);
  return stamp(g,'volcano',Math.round(60*s),x,z,0);
}

function shipwreck(x,z){
  const g=group();
  const hull=box(90,18,28,0x7a4a2a); hull.position.y=10; hull.rotation.z=0.18; g.add(hull);
  const mast=cyl(1.6,40,0xc97a3a,6); mast.position.set(-10,32,0); mast.rotation.z=-0.2; g.add(mast);
  return stamp(g,'shipwreck',52,x,z,r()*0.6);
}

function palace(x,z){
  const g=group();
  const body=box(80,28,50,0x43cba8); body.position.y=16; g.add(body);
  const dome=sph(18,0xffd23f,12); dome.position.set(0,36,0); g.add(dome);
  for(const sx of [-28,28]){
    const t=cyl(8,36,0x2fae8e,8); t.position.set(sx,18,18); g.add(t);
    const cap=cone(10,10,0xffd23f,8); cap.position.set(sx,38,18); g.add(cap);
  }
  return stamp(g,'palace',46,x,z,0);
}

function station(x,z){
  const g=group();
  const core=cyl(16,16,0xe6e8f2,12); core.rotation.z=Math.PI/2; core.position.y=30; g.add(core);
  const wing=box(90,6,22,0x4a7be0); wing.position.y=30; g.add(wing);
  const wing2=box(22,6,70,0x4a7be0); wing2.position.y=30; g.add(wing2);
  const dish=cyl(10,3,0xbfe8ff,10); dish.position.set(0,40,0); g.add(dish);
  return stamp(g,'station',54,x,z,0.4);
}

function planet(x,z,s,col,ring){
  const g=group();
  const p=sph((s||24), col||0xff7cb8, 14); p.position.y=s||24; g.add(p);
  if(ring){
    const rg=new THREE.Mesh(new THREE.TorusGeometry((s||24)*1.6, 2.2, 6, 20), mat(0xffd84a));
    rg.rotation.x=Math.PI/2.4; rg.position.y=s||24; g.add(rg);
  }
  return stamp(g,'planet',Math.round((s||24)*1.6),x,z,0);
}

function ginger(x,z,s){
  s=s||1;
  const w=50*s,d=40*s,h=32*s;
  const g=group();
  const body=box(w,h,d,0xc97a3a); body.position.y=h/2; g.add(body);
  addRoof(g,w+4,d+4,16*s,h,0xff6b6b);
  windows(g,w,h,d,8*s,3,1);
  const gum=sph(4*s,0xff9bd2,8); gum.position.set(-10,h+2,d/2); g.add(gum);
  return stamp(g,'gingerbread',Math.round(40*s),x,z,0);
}

function sweetshop(x,z){
  return shop(x,z,{w:64,d:48,h:34,wall:0xff9bd2,roof:0xffd23f});
}

function moonbase(x,z){
  const g=group();
  const dome=sph(24,0xcfd3ff,12); dome.scale.y=0.6; dome.position.y=14; g.add(dome);
  const pad=cyl(30,3,0x5b5f73,12); pad.position.y=1.5; g.add(pad);
  const tube=cyl(6,20,0xe6e8f2,8); tube.position.set(20,8,0); tube.rotation.z=Math.PI/2; g.add(tube);
  return stamp(g,'moonbase',36,x,z,0);
}

function farmhouse(x,z){
  return house(x,z,{w:58,d:42,h:30,wall:0xfff3c8,roof:0xe9584e});
}

function stables(x,z){
  return barn(x,z,{w:60,d:36,h:24,wall:0xc97a3a});
}

// small / mid props
function tree(x,z,sc){
  sc=sc||(0.8+r()*1.1);
  const g=group();
  const tr=cyl(2.2*sc,12*sc,0x8a5a32,6); tr.position.y=6*sc; g.add(tr);
  const leaf=sph(10*sc,0x3fbf5a,8); leaf.position.y=16*sc; g.add(leaf);
  return stamp(g,'tree',Math.round(16*sc),x,z,0);
}
function palm(x,z,sc){
  sc=sc||1;
  const g=group();
  const tr=cyl(2*sc,20*sc,0x8a5a32,6); tr.position.y=10*sc; g.add(tr);
  for(let i=0;i<5;i++){
    const leaf=box(16*sc,1.2,4*sc,0x2f9e44);
    leaf.position.set(0,20*sc,0); leaf.rotation.z=(i-2)*0.4; leaf.rotation.y=i*0.7; g.add(leaf);
  }
  return stamp(g,'palm',Math.round(18*sc),x,z,0);
}
function bin(x,z){const g=group();const b=cyl(4,8,0x2e6b45,8);b.position.y=4;g.add(b);return stamp(g,'bin',10,x,z,0);}
function bench(x,z){const g=group();const b=box(16,3,5,0x8a5a32);b.position.y=5;g.add(b);const l=box(16,8,1.4,0x8a5a32);l.position.set(0,8,-2);g.add(l);return stamp(g,'bench',12,x,z,r()*TAU);}
function person(x,z,col){
  const g=group();
  const body=cyl(3.2,8,col||pick([0xe9584e,0x3d8be0,0x1d8a5a,0xc2357e,0xff7a6b],r),8); body.position.y=6; g.add(body);
  const head=sph(3.2,0xffd2a8,8); head.position.y=12; g.add(head);
  return stamp(g,'person',10,x,z,0);
}
function car(x,z,col){
  const g=group();
  const body=box(18,6,10,col||pick([0xe9584e,0x3d8be0,0xffd23f,0x222222,0x2fae8e],r)); body.position.y=5; g.add(body);
  const cab=box(8,5,9,0xbfe8ff); cab.position.set(-2,9.5,0); g.add(cab);
  return stamp(g,'car',16,x,z,r()*TAU);
}
function bus(x,z){
  const g=group();
  const body=box(36,10,12,0xffc531); body.position.y=8; g.add(body);
  for(let i=0;i<4;i++){const w=box(5,6,1,0xbfe8ff);w.position.set(-12+i*8,9,6.2);g.add(w);}
  return stamp(g,'bus',28,x,z,r()*0.2);
}
function tractor(x,z,col){
  const g=group();
  const body=box(20,8,12,col||0xe9584e); body.position.y=8; g.add(body);
  const cab=box(8,8,10,0xbfe8ff); cab.position.set(4,14,0); g.add(cab);
  const wh=cyl(5,3,0x3a3a3a,8); wh.rotation.z=Math.PI/2; wh.position.set(-6,5,0); g.add(wh);
  return stamp(g,'tractor',20,x,z,r()*TAU);
}
function animal(x,z,kind){
  const col={cat:0xffb54f,dog:0xc97a3a,sheep:0xfff3c8,pig:0xff9bd2,cow:0x5b5f73,chick:0xffd23f,penguin:0x222222,dino:0x7ee07a}[kind]||0xc97a3a;
  const g=group();
  const body=sph(kind==='cow'||kind==='dino'?8:5, col, 8); body.scale.set(1.3,0.9,0.8); body.position.y=kind==='cow'?8:5; g.add(body);
  const head=sph(kind==='cow'||kind==='dino'?5:3.2, col, 8); head.position.set(6, body.position.y+2, 0); g.add(head);
  return stamp(g,kind||'animal', kind==='dino'?22: kind==='cow'?18:12, x,z, r()*TAU);
}
function longneck(x,z){
  const g=group();
  const body=sph(16,0x7ee07a,8); body.scale.set(1.4,0.9,0.9); body.position.y=16; g.add(body);
  const neck=cyl(3,36,0x7ee07a,8); neck.position.set(10,34,0); neck.rotation.z=-0.4; g.add(neck);
  const head=sph(6,0x7ee07a,8); head.position.set(20,50,0); g.add(head);
  return stamp(g,'longneck',40,x,z,r()*0.5);
}
function elephant(x,z){
  const g=group();
  const body=sph(14,0xb8b4c8,8); body.scale.set(1.3,0.95,0.9); body.position.y=16; g.add(body);
  const head=sph(9,0xb8b4c8,8); head.position.set(12,20,0); g.add(head);
  const t=cyl(2,16,0xb8b4c8,6); t.position.set(18,12,0); t.rotation.z=0.6; g.add(t);
  return stamp(g,'elephant',32,x,z,0);
}
function giraffe(x,z){
  const g=group();
  const body=box(18,10,10,0xffb54f); body.position.y=22; g.add(body);
  const neck=cyl(2.4,24,0xffb54f,6); neck.position.set(8,36,0); g.add(neck);
  const head=sph(4,0xffb54f,8); head.position.set(8,50,0); g.add(head);
  return stamp(g,'giraffe',36,x,z,0);
}
function whale(x,z){
  const g=group();
  const body=sph(22,0x4a6a8a,10); body.scale.set(2.2,0.8,1); body.position.y=16; g.add(body);
  const tail=box(8,4,22,0x4a6a8a); tail.position.set(-36,16,0); g.add(tail);
  return stamp(g,'whale',48,x,z,r()*0.4);
}
function rocket(x,z){
  const g=group();
  const body=cyl(8,36,0xe6e8f2,10); body.position.y=22; g.add(body);
  const cap=cone(8,14,0xe9584e,8); cap.position.y=47; g.add(cap);
  const fin=box(16,8,2,0xe9584e); fin.position.y=8; g.add(fin);
  return stamp(g,'rocket',32,x,z,0);
}
function asteroid(x,z,s){
  s=s||(10+r()*16);
  const g=group();
  const a=sph(s,0x8a849c,7); a.scale.set(1.1+r()*0.3,0.8+r()*0.3,1); a.position.y=s; g.add(a);
  return stamp(g,'asteroid',Math.round(s*1.3),x,z,0);
}
function fountain(x,z){
  const g=group();
  const base=cyl(14,4,0x9b93ad,12); base.position.y=2; g.add(base);
  const water=cyl(10,1.5,0x4a90e2,12); water.position.y=4.2; g.add(water);
  const jet=cyl(1.4,12,0xbfe8ff,6); jet.position.y=10; g.add(jet);
  return stamp(g,'fountain',22,x,z,0);
}
function hay(x,z){
  const g=group();
  const b=cyl(8,10,0xe8c050,10); b.rotation.z=Math.PI/2; b.position.y=8; g.add(b);
  return stamp(g,'hay',14,x,z,r()*TAU);
}
function present(x,z){
  const g=group();
  const b=box(8,8,8,pick([0xe9584e,0x2fae8e,0x4a90e2],r)); b.position.y=4; g.add(b);
  return stamp(g,'present',10,x,z,0);
}
function snowman(x,z){
  const g=group();
  const a=sph(8,0xffffff,8); a.position.y=8; g.add(a);
  const b=sph(6,0xffffff,8); b.position.y=18; g.add(b);
  return stamp(g,'snowman',16,x,z,0);
}
function rare(x,z){
  const g=group();
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(8), mat(0xffd84a));
  star.position.y=10; g.add(star);
  return stamp(g,'rare',12,x,z,0);
}
function lamp(x,z){
  const g=group();
  const p=cyl(1,16,0x5b5f73,6); p.position.y=8; g.add(p);
  const l=sph(3,0xffd84a,8); l.position.y=17; g.add(l);
  return stamp(g,'lamp',12,x,z,0);
}
function postbox(x,z){
  const g=group();
  const b=box(6,12,6,0xe23b3b); b.position.y=6; g.add(b);
  return stamp(g,'postbox',10,x,z,0);
}
function coneProp(x,z){
  const g=group();
  const c=cone(4,10,0xff8a2a,8); c.position.y=5; g.add(c);
  return stamp(g,'cone',9,x,z,0);
}
function flower(x,z,col){
  const g=group();
  const s=cyl(0.8,8,0x2f9e44,5); s.position.y=4; g.add(s);
  const h=sph(3.2,col||0xff6b6b,8); h.position.y=9; g.add(h);
  return stamp(g,'flower',8,x,z,0);
}
function toadstool(x,z){
  const g=group();
  const st=cyl(3,8,0xfff3c8,8); st.position.y=4; g.add(st);
  const cap=cone(8,6,0xe9584e,8); cap.position.y=10; cap.rotation.x=Math.PI; g.add(cap);
  return stamp(g,'toadstool',12,x,z,0);
}
function crystal(x,z){
  const g=group();
  const c=mesh(new THREE.OctahedronGeometry(8), 0xa78bfa); c.position.y=10; g.add(c);
  return stamp(g,'crystal',14,x,z,0);
}
function coral(x,z){
  const g=group();
  for(let i=0;i<3;i++){const c=cyl(2,10+i*4,pick([0xff6b6b,0xff9bd2,0xffd23f],r),6); c.position.set((i-1)*4,6+i*2,0); g.add(c);}
  return stamp(g,'coral',14,x,z,0);
}
function shell(x,z){
  const g=group();
  const s=sph(5,0xfff3c8,8); s.scale.set(1.3,0.6,1); s.position.y=3; g.add(s);
  return stamp(g,'shell',8,x,z,0);
}
function cupcake(x,z){
  const g=group();
  const b=cyl(5,5,0xc97a3a,8); b.position.y=3; g.add(b);
  const top=sph(5,0xff9bd2,8); top.position.y=8; g.add(top);
  return stamp(g,'cupcake',10,x,z,0);
}
function lolly(x,z){
  const g=group();
  const st=cyl(0.8,14,0xfff3c8,5); st.position.y=7; g.add(st);
  const h=sph(6,pick([0xff6b6b,0x4a90e2,0x7ee07a],r),8); h.position.y=16; g.add(h);
  return stamp(g,'lolly',14,x,z,0);
}
function bush(x,z){
  const g=group();
  const b=sph(8,0x2f9e44,8); b.position.y=7; g.add(b);
  return stamp(g,'bush',12,x,z,0);
}

function mergeGeos(geos){
  const chunks=[];let n=0;
  for(const g of geos){if(!g)continue;const ng=g.index?g.toNonIndexed():g;const a=ng.attributes.position.array;chunks.push(a);n+=a.length;if(ng!==g)ng.dispose();g.dispose();}
  if(!n)return null;
  const pos=new Float32Array(n);let o=0;for(const a of chunks){pos.set(a,o);o+=a.length;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.computeVertexNormals();return geo;
}
// Thin ground layers so the hole can sit clearly above them, and so box sides do not stair-step at bends.
const Y_SPOT=0.05,Y_CURB=0.12,Y_ROAD=0.22,Y_JUNC=0.23,Y_MARK=0.32,Y_HOLE=1.35;
function groundMat(color,opts){
  const m=new THREE.MeshLambertMaterial({color,depthWrite:opts&&opts.depthWrite===false?false:true,transparent:!!(opts&&opts.transparent),opacity:(opts&&opts.opacity)!=null?opts.opacity:1,polygonOffset:true,polygonOffsetFactor:opts&&opts.factor||0,polygonOffsetUnits:opts&&opts.units||0});
  return m;
}
function cleanPts(pts,loop){
  const out=[];
  for(let i=0;i<pts.length;i++){const p=pts[i];if(!out.length){out.push(p);continue;}const q=out[out.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>1.2)out.push(p);}
  if(loop&&out.length>2){const a=out[0],b=out[out.length-1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<10)out.pop();}
  return out;
}
function makeRibbonGeo(rawPts,width,loop){
  const pts=cleanPts(rawPts,loop),n=pts.length,half=width/2;
  if(n<2)return null;
  const Lx=new Float32Array(n),Lz=new Float32Array(n),Rx=new Float32Array(n),Rz=new Float32Array(n);
  for(let i=0;i<n;i++){
    const prev=pts[(i-1+n)%n],cur=pts[i],next=pts[(i+1)%n];
    const atStart=!loop&&i===0,atEnd=!loop&&i===n-1;
    let n1x,n1z,n2x,n2z;
    if(atStart){const tx=next[0]-cur[0],tz=next[1]-cur[1],l=Math.hypot(tx,tz)||1;n1x=n2x=-tz/l;n1z=n2z=tx/l;}
    else if(atEnd){const tx=cur[0]-prev[0],tz=cur[1]-prev[1],l=Math.hypot(tx,tz)||1;n1x=n2x=-tz/l;n1z=n2z=tx/l;}
    else{
      const t1x=cur[0]-prev[0],t1z=cur[1]-prev[1],l1=Math.hypot(t1x,t1z)||1;
      const t2x=next[0]-cur[0],t2z=next[1]-cur[1],l2=Math.hypot(t2x,t2z)||1;
      n1x=-t1z/l1;n1z=t1x/l1;n2x=-t2z/l2;n2z=t2x/l2;
    }
    let mx=n1x+n2x,mz=n1z+n2z,ml=Math.hypot(mx,mz),scale=1;
    if(ml>1e-6){mx/=ml;mz/=ml;const d=mx*n1x+mz*n1z;if(Math.abs(d)>0.45)scale=Math.min(1.2,1/d);else{mx=n1x;mz=n1z;}}
    else{mx=n1x;mz=n1z;}
    Lx[i]=cur[0]+mx*half*scale;Lz[i]=cur[1]+mz*half*scale;
    Rx[i]=cur[0]-mx*half*scale;Rz[i]=cur[1]-mz*half*scale;
  }
  const segs=loop?n:n-1,pos=new Float32Array(segs*6*3);let o=0;
  const vert=(x,z)=>{pos[o++]=x;pos[o++]=0;pos[o++]=z;};
  for(let i=0;i<segs;i++){
    const j=(i+1)%n;
    // CCW in XZ when viewed from +Y so Lambert lighting hits the top face.
    vert(Lx[i],Lz[i]);vert(Rx[j],Rz[j]);vert(Rx[i],Rz[i]);
    vert(Lx[i],Lz[i]);vert(Lx[j],Lz[j]);vert(Rx[j],Rz[j]);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.computeVertexNormals();return geo;
}
function discGeo(x,z,rad,seg){
  const g=new THREE.CircleGeometry(rad,seg||20);g.rotateX(-Math.PI/2);g.translate(x,0,z);return g;
}
function sampleCenterline(P,spacing){
  const step=spacing||4,n=Math.max(2,Math.ceil(P.len/step)),pts=[];
  // Even arc-length samples along the baked (already-bezier) path. Gameplay still uses PATHS as-is.
  if(P.loop){for(let i=0;i<n;i++){const q=pathAt(P,(i/n)*P.len);pts.push([q.x,q.y]);}return pts;}
  for(let i=0;i<n;i++){const q=pathAt(P,(i/n)*P.len);pts.push([q.x,q.y]);}
  const end=P.pts[P.pts.length-1];
  if(Math.hypot(pts[pts.length-1][0]-end[0],pts[pts.length-1][1]-end[1])>1)pts.push([end[0],end[1]]);
  return pts;
}
function angWrap(d){while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d;}
function pushYUp(arr,ax,az,bx,bz,cx,cz){
  const ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az);
  if(ny<0){const tx=bx,tz=bz;bx=cx;bz=cz;cx=tx;cz=tz;}
  arr.push(ax,0,az,bx,0,bz,cx,0,cz);
}
function trisToGeo(tris){
  if(!tris.length)return null;
  const pos=new Float32Array(tris);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.computeVertexNormals();return geo;
}
// Round visual-centerline elbows. Gentle curves use local samples; sharp corners
// extend along nearly-straight arms so the radius is not capped by the 4-unit spacing.
function extendStraight(pts,loop,i0,dir,heading,maxD){
  const n=pts.length;let acc=0,prev=pts[(i0+n)%n],idx=i0,hx=Math.cos(heading),hz=Math.sin(heading);
  for(let k=0;k<n-1;k++){
    let j=idx+dir;
    if(loop)j=(j+n)%n;
    else if(j<0||j>=n)break;
    const cur=pts[j],seg=Math.hypot(cur[0]-prev[0],cur[1]-prev[1])||1;
    const ux=(cur[0]-prev[0])/seg,uz=(cur[1]-prev[1])/seg;
    if(ux*hx+uz*hz<0.94&&acc>8)break;
    acc+=seg;prev=cur;idx=j;
    if(acc>=maxD)break;
    if(loop&&j===i0)break;
  }
  return {p:prev,acc,idx};
}
function chaikin(pts,loop,iters){
  let p=pts;
  for(let k=0;k<(iters||2);k++){
    const n=p.length;if(n<3)break;
    const out=[],segs=loop?n:n-1;
    if(!loop)out.push(p[0]);
    for(let i=0;i<segs;i++){
      const a=p[i],b=p[(i+1)%n];
      if(loop||i>0)out.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25]);
      if(loop||i<segs-1)out.push([a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);
    }
    if(!loop)out.push(p[n-1]);
    p=out;
  }
  return p;
}
function softenCenterline(raw,loop,minR){
  const pts=cleanPts(raw,loop);if(pts.length<3||!minR)return pts;
  const n=pts.length,out=[],used=new Uint8Array(n),at=i=>pts[(i+n)%n];
  if(!loop)out.push(pts[0]);
  const start=loop?0:1,end=loop?n:n-1;
  for(let ii=start;ii<end;ii++){
    if(used[ii])continue;
    const A0=at(ii-1),B=pts[ii],C0=at(ii+1);
    const lab0=Math.hypot(B[0]-A0[0],B[1]-A0[1])||1,lbc0=Math.hypot(C0[0]-B[0],C0[1]-B[1])||1;
    const a1=Math.atan2(B[1]-A0[1],B[0]-A0[0]),a2=Math.atan2(C0[1]-B[1],C0[0]-B[0]);
    const turn=angWrap(a2-a1),phi=Math.abs(turn);
    if(phi<0.20){out.push(B);continue;}
    let A=A0,C=C0,lab=lab0,lbc=lbc0,accB=lab0,accF=lbc0;
    if(phi>0.35){
      const back=extendStraight(pts,loop,ii,-1,a1+Math.PI,Math.max(120,minR*1.4));
      const fwd=extendStraight(pts,loop,ii,1,a2,Math.max(120,minR*1.4));
      if(back.acc>accB){A=back.p;accB=back.acc;lab=Math.hypot(B[0]-A[0],B[1]-A[1])||1;}
      if(fwd.acc>accF){C=fwd.p;accF=fwd.acc;lbc=Math.hypot(C[0]-B[0],C[1]-B[1])||1;}
    }
    const tph=Math.tan(phi/2);if(tph<1e-4){out.push(B);continue;}
    let R=minR,maxR=Math.min(accB,accF)*0.45/tph;if(R>maxR)R=maxR;
    if(R<10){out.push(B);continue;}
    const tlen=R*tph;
    const ux1=(B[0]-A[0])/lab,uy1=(B[1]-A[1])/lab,ux2=(C[0]-B[0])/lbc,uy2=(C[1]-B[1])/lbc;
    const T1=[B[0]-ux1*tlen,B[1]-uy1*tlen],T2=[B[0]+ux2*tlen,B[1]+uy2*tlen];
    const sign=turn>0?1:-1,Fx=T1[0]-uy1*R*sign,Fz=T1[1]+ux1*R*sign;
    if(R>=22){
      while(out.length>(loop?0:1)){
        const p=out[out.length-1],along=(p[0]-T1[0])*ux1+(p[1]-T1[1])*uy1;
        if(along<=1)break;
        out.pop();
      }
    }
    out.push(T1);
    let aStart=Math.atan2(T1[1]-Fz,T1[0]-Fx),aEnd=Math.atan2(T2[1]-Fz,T2[0]-Fx),span=aEnd-aStart;
    if(sign>0){if(span<0)span+=TAU;}else{if(span>0)span-=TAU;}
    const steps=Math.max(10,Math.ceil(Math.abs(span)/(Math.PI/42)));
    for(let k=1;k<steps;k++){const a=aStart+span*k/steps;out.push([Fx+Math.cos(a)*R,Fz+Math.sin(a)*R]);}
    out.push(T2);
    if(R>=22){
      for(let step=1;step<n;step++){
        const jj=loop?((ii+step)%n):(ii+step);
        if(!loop&&jj>=end)break;
        if(loop&&step>1&&jj===start)break;
        const along=(pts[jj][0]-T2[0])*ux2+(pts[jj][1]-T2[1])*uy2;
        if(along>=0)break;
        used[jj]=1;
      }
    }
  }
  if(!loop)out.push(pts[pts.length-1]);
  return cleanPts(out,loop);
}
function pathWidth(P,widthOrFn){
  return typeof widthOrFn==='number'?widthOrFn:(typeof widthOrFn==='function'?widthOrFn(P):P.w||90);
}
function addPathLayer(paths,widthOrFn,col,y,order){
  const geos=[];let maxW=0;
  for(const P of paths){
    const w=pathWidth(P,widthOrFn);if(w>maxW)maxW=w;
    // Visual centerline only: generous corner arcs plus Chaikin, then a dense ribbon. Cars still follow PATHS.
    const pts=chaikin(softenCenterline(sampleCenterline(P,4),P.loop,(P.w||w)*1.4),P.loop,2);
    const g=makeRibbonGeo(pts,w,P.loop);if(g)geos.push(g);
    if(!P.loop&&pts.length){const a=pts[0],b=pts[pts.length-1];geos.push(discGeo(a[0],a[1],w/2,32));geos.push(discGeo(b[0],b[1],w/2,32));}
  }
  for(const J of JUNCTS){
    geos.push(discGeo(J.x,J.y,maxW/2,32));
  }
  const geo=mergeGeos(geos);if(!geo)return;
  const mesh=new THREE.Mesh(geo,groundMat(col,{factor:-1,units:-1}));
  mesh.position.y=y;mesh.renderOrder=order;mesh.receiveShadow=false;scene.add(mesh);
}
function addGround(pal){
  const gd=new THREE.Mesh(new THREE.PlaneGeometry(WW+400,WD+400),groundMat(pal.g,{factor:1,units:1}));
  gd.rotation.x=-Math.PI/2;gd.position.set(WW/2,0,WD/2);gd.renderOrder=0;scene.add(gd);
  const spots=[];
  for(let i=0;i<18;i++)spots.push(discGeo(r()*WW,r()*WD,14+r()*18,10));
  const sg=mergeGeos(spots);if(!sg)return;
  const sm=new THREE.Mesh(sg,groundMat(pal.g2,{depthWrite:false,factor:-1,units:-1}));
  sm.position.y=Y_SPOT;sm.renderOrder=1;scene.add(sm);
}
function addRoadMarks(n,pal){
  if(!PATHS.length)return;
  const geos=[];
  const step=n===0?70:46,dash=n===0?36:12,halfW=n===0?3:2.5,skip=n===0?110:90;
  for(const P of PATHS){
    for(let s=8;s+dash<P.len-8;s+=step){
      const a=pathAt(P,s);if(nearJunc(a.x,a.y,skip))continue;
      const b=pathAt(P,s+dash);
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
      // skip any sample that wrapped or cut a chord across a bend/loop
      if(len<dash*0.6||len>dash*1.35)continue;
      const geo=new THREE.PlaneGeometry(halfW*2,len);
      geo.rotateX(-Math.PI/2);
      const m=new THREE.Matrix4();
      m.makeRotationY(Math.atan2(dx,dy));
      m.setPosition((a.x+b.x)/2,0,(a.y+b.y)/2);
      geo.applyMatrix4(m);
      geos.push(geo);
    }
  }
  const g=mergeGeos(geos);if(!g)return;
  const mesh=new THREE.Mesh(g,groundMat(n===0?0xffffff:(pal.curb||0xffffff),{depthWrite:false,factor:-2,units:-2}));
  mesh.position.y=Y_MARK;mesh.renderOrder=5;scene.add(mesh);
}
function setLights(pal){
  scene.background=new THREE.Color(pal.sky);
  scene.fog=new THREE.Fog(pal.fog,1600,3600);
  scene.add(new THREE.HemisphereLight(0xfff4e0,pal.g,0.95));
  const dir=new THREE.DirectionalLight(0xfff2d0,1.05);
  dir.position.set(400,700,280);dir.castShadow=false;scene.add(dir);
  scene.add(new THREE.AmbientLight(0xffffff,0.28));
  renderer.setClearColor(pal.sky,1);
}
function skinCol(i){return hex(SKINS[P.skin][i===3?3:i]);}
function holeMat(color){
  return new THREE.MeshBasicMaterial({color,depthTest:true,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
}
function rebuildHoleVisual(){
  const g=group();
  // A slightly dish-shaped well that sits above every ground layer (roads, marks, spots).
  const dark=new THREE.Mesh(GEO.circle,holeMat(skinCol(0)));
  dark.rotation.x=-Math.PI/2;dark.position.y=0;dark.renderOrder=20;g.add(dark);
  const inner=new THREE.Mesh(GEO.circle,holeMat(hex(SKINS[P.skin][3])));
  inner.rotation.x=-Math.PI/2;inner.position.y=0.06;inner.renderOrder=21;g.add(inner);
  const spin=group();spin.renderOrder=22;
  const mk=hex(SKINS[P.skin][1]),body=hex(SKINS[P.skin][0]),tag=SKINS[P.skin][4];
  for(let i=0;i<14;i++){
    const a=i*TAU/14,m=box(0.18,0.1,0.42,body);
    m.position.set(Math.cos(a)*1.08,0.12,Math.sin(a)*1.08);
    m.rotation.y=-a;m.renderOrder=22;spin.add(m);
  }
  const lipMat=new THREE.MeshLambertMaterial({color:mk,depthTest:true,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
  const lip=new THREE.Mesh(new THREE.TorusGeometry(1.12,0.1,8,28),lipMat);
  lip.rotation.x=Math.PI/2;lip.position.y=0.1;lip.renderOrder=22;spin.add(lip);
  if(tag==='g'){for(let i=0;i<7;i++){const a=i*TAU/7+.2,s=mesh(new THREE.OctahedronGeometry(0.08),0xffd84a);s.position.set(Math.cos(a)*1.08,0.2,Math.sin(a)*1.08);s.renderOrder=22;spin.add(s);}}
  if(tag==='b'||tag==='a'){for(let i=0;i<(tag==='b'?10:8);i++){const a=i*TAU/(tag==='b'?10:8)+.2,s=mesh(GEO.sph,0xffffff);s.scale.setScalar(0.05);s.position.set(Math.cos(a)*1.08,0.2,Math.sin(a)*1.08);s.renderOrder=22;spin.add(s);}}
  if(tag==='c'){const cols=[0xff6b6b,0xffd84a,0x7ee07a,0x4a90e2,0xff9bd2,0xa78bfa];for(let i=0;i<12;i++){const a=i*TAU/12,s=mesh(GEO.sph,cols[i%6]);s.scale.setScalar(0.06);s.position.set(Math.cos(a)*1.08,0.2,Math.sin(a)*1.08);s.renderOrder=22;spin.add(s);}}
  g.add(spin);
  g.renderOrder=20;
  scene.add(g);
  holeMesh=g;rimSpin=spin;holeDark=dark;holeInnerM=inner;
  updateHoleVisual();
}
function updateHoleVisual(){
  if(!holeMesh)return;
  const rad=Math.max(8,hole_.r);
  // Always above roads (Y_ROAD=0.22), marks (0.32) and any leftover ground decals.
  holeMesh.position.set(hole_.x,Y_HOLE,hole_.y);
  holeDark.scale.set(rad,rad,1);
  holeInnerM.scale.set(rad*0.72,rad*0.72,1);
  rimSpin.scale.set(rad,1,rad);
  rimSpin.rotation.y=-L.t*SPIN;
}
let camLock=0;
function updateCamera(){
  if(camLock)return;
  const hx=hole_.x,hz=hole_.y,rad=hole_.r;
  camera.position.set(hx+40,390+rad*0.7,hz+540+rad*1.4);
  camera.lookAt(_look.set(hx,12,hz-20));
}
function clearWorld(){
  for(let i=scene.children.length-1;i>=0;i--)scene.remove(scene.children[i]);
  for(let i=0;i<MAXE;i++){const e=E[i];e.mesh=null;e.shadow=null;e.lamp=null;e.alive=0;e.fall=0;}
  NE=0;maxS=0;boxes.length=0;holeMesh=null;rimSpin=null;holeDark=null;holeInnerM=null;
}
function worldSetup(n){
  const pal=PAL[n];
  setLights(pal);addGround(pal);
  if(n===0){addPathLayer(PATHS,132,pal.curb,Y_CURB,2);addPathLayer(PATHS,108,pal.road,Y_ROAD,3);}
  else{addPathLayer(PATHS,P=>P.w||90,pal.road,Y_ROAD,3);}
  addRoadMarks(n,pal);
  rebuildHoleVisual();
  boxes.push([hole_.x-hole_.r-24,hole_.y-hole_.r-24,hole_.x+hole_.r+24,hole_.y+hole_.r+24]);
}

function emergency(x,z){
  const g=group();
  const body=box(22,7,11,0xe6e8f2);body.position.y=6;g.add(body);
  const cab=box(8,6,10,0xbfe8ff);cab.position.set(-5,11,0);g.add(cab);
  const bar=box(8,2,10,0xe9584e);bar.position.set(2,14,0);g.add(bar);
  return stamp(g,'emergency',20,x,z,0);
}
function trafficLight(x,z){
  const g=group();
  const p=cyl(1.2,16,0x5b5f73,6);p.position.y=8;g.add(p);
  const head=box(6,16,6,0x2b2140);head.position.y=22;g.add(head);
  const lamp=sph(2.4,0x2fae8e,8);lamp.position.set(0,22,3.4);g.add(lamp);
  g.userData.lamp=lamp;
  return stamp(g,'light',11,x,z,0);
}
function addTownLights(){
  for(let ji=0;ji<JUNCTS.length&&NE<MAX_ITEMS;ji++){
    const j=JUNCTS[ji];
    for(const grp of [0,1]){
      const arm=j.arms.find(a=>a.group===grp)||j.arms[0];if(!arm)continue;
      const q=pathAt(PATHS[arm.pi],arm.s),side=grp?1:-1;
      let x=j.x+q.nx*side*(PATHS[arm.pi].w/2+16),y=j.y+q.ny*side*(PATHS[arm.pi].w/2+16);
      for(let k=0;k<8&&onRoad(x,y,6);k++){x+=q.nx*side*4;y+=q.ny*side*4;}
      const g=trafficLight(x,y);if(!g)continue;
      const e=g.userData.e;e.j=ji;e.grp=grp;e.s=11;e.c=1;e.hb=22;
      boxes.push([x-10,y-24,x+10,y+24]);
    }
  }
}

function town(){
  // 12 large buildings
  placeLarge((x,z)=>shop(x,z,{w:80,d:60,h:40}), 50, [[760,820],[1260,540]]);
  placeLarge((x,z)=>shop(x,z,{w:64,d:50,h:34,wall:0xe9584e,roof:0xff7a6b}), 44, [[1260,540],[700,540]]);
  placeLarge(bandstand, 36, [[1080,780]]);
  placeLarge(fountain, 24, [[880,780]]);
  const walls=[0x2fae8e,0x3d8be0,0xe9584e,0xe95c9c,0x9a62d8,0xf39a2d,0xff7a6b,0x3d8be0];
  walls.forEach((c,i)=>placeLarge((x,z)=>house(x,z,{wall:c,w:56+i*4,d:46+i*3,h:34+i*3}), 44));
  // mid
  tryMany((x,z)=>car(x,z), 6, 16);
  placeLarge(bus, 28);
  tryMany((x,z)=>emergency(x,z), 4, 20);
  tryMany((x,z)=>tractor(x,z,0x2f9e44), 2, 20);
  tryMany((x,z)=>person(x,z), 10, 10);
  tryMany((x,z)=>animal(x,z,pick(['cat','dog','sheep'],r)), 5, 12);
  tryMany(bin, 4, 10);
  tryMany(bench, 4, 12);
  tryMany(lamp, 4, 12);
  tryMany(postbox, 2, 10);
  tryMany(coneProp, 3, 9);
  fillSmall([tree, bench, (x,z)=>person(x,z), bin], 92);
  addRares(2);
}
function space(){
  placeLarge(station, 54, [[1260,540]]);
  placeLarge((x,z)=>planet(x,z,32,0xff7cb8,true), 50, [[700,540]]);
  placeLarge((x,z)=>planet(x,z,26,0x4a7be0,false), 40, [[1200,820]]);
  placeLarge((x,z)=>planet(x,z,20,0xffd84a,true), 34, [[760,820]]);
  placeLarge(moonbase, 36, [[1080,420]]);
  placeLarge(rocket, 32);
  placeLarge(rocket, 32);
  // a second station-like satellite cluster as a large landmark
  placeLarge((x,z)=>{
    const g=group();
    const core=sph(16,0xe6e8f2,10); core.position.y=24; g.add(core);
    const pan=box(50,3,12,0x4a7be0); pan.position.y=24; g.add(pan);
    return stamp(g,'satellite',34,x,z,0);
  }, 34);
  placeLarge(rocket, 32);
  placeLarge(moonbase, 36);
  tryMany((x,z)=>asteroid(x,z,18+r()*10), 6, 28);
  tryMany((x,z)=>asteroid(x,z,8+r()*6), 8, 16);
  tryMany((x,z)=>person(x,z,0xe6e8f2), 6, 10); // astronauts
  tryMany((x,z)=>{ // alien
    const g=group(); const b=cyl(4,10,0x7ee07a,8); b.position.y=7; g.add(b);
    const h=sph(5,0x7ee07a,8); h.position.y=15; g.add(h);
    return stamp(g,'alien',14,x,z,0);
  }, 5, 14);
  fillSmall([(x,z)=>asteroid(x,z,8+r()*8), (x,z)=>person(x,z,0xe6e8f2)], 92);
  addRares(2);
}
function magical(){
  placeLarge((x,z)=>castle(x,z,true), 70, [[1260,540]]);
  placeLarge((x,z)=>castle(x,z,false), 52, [[700,540]]);
  placeLarge((x,z)=>tower(x,z,90), 50, [[1200,820]]);
  placeLarge((x,z)=>tower(x,z,75), 44);
  placeLarge((x,z)=>tower(x,z,80), 46);
  placeLarge((x,z)=>house(x,z,{w:48,d:40,h:32,wall:0xd9c8ff,roof:0x7b3fe4}), 34); // wizard house
  placeLarge((x,z)=>house(x,z,{w:44,d:36,h:28,wall:0xfff3c8,roof:0xff7cb8}), 32);
  placeLarge((x,z)=>house(x,z,{w:40,d:34,h:26,wall:0x9fe08f,roof:0x5cb86a}), 30);
  tryMany(toadstool, 8, 12);
  tryMany(crystal, 5, 14);
  tryMany((x,z)=>person(x,z,pick([0xd9c8ff,0xffd23f,0x7b3fe4],r)), 8, 10);
  tryMany((x,z)=>animal(x,z,'sheep'), 3, 12); // stand-in unicorns/creatures get a crystal horn later
  fillSmall([toadstool, tree, crystal, (x,z)=>person(x,z)], 92);
  addRares(2);
}
function undersea(){
  placeLarge(palace, 46, [[1260,540]]);
  placeLarge(shipwreck, 52, [[700,540]]);
  placeLarge(shipwreck, 52, [[1200,820]]);
  placeLarge(temple, 48, [[760,820]]);
  placeLarge(whale, 48, [[1080,420]]);
  placeLarge((x,z)=>{ // second large sea creature — shark/whale-ish
    const g=group(); const b=sph(16,0x5b5f73,8); b.scale.set(1.8,0.7,0.9); b.position.y=14; g.add(b);
    return stamp(g,'shark',36,x,z,0.3);
  }, 36);
  placeLarge((x,z)=>{ // coral castle
    const g=group(); const b=box(40,28,40,0xff7cb8); b.position.y=14; g.add(b);
    const d=sph(14,0xff9bd2,8); d.position.y=34; g.add(d);
    return stamp(g,'coralcastle',36,x,z,0);
  }, 36);
  placeLarge((x,z)=>{ const g=group(); const s=cyl(18,10,0x4a90e2,10); s.position.y=6; g.add(s); const t=box(40,8,16,0x5b5f73); t.position.y=14; g.add(t); return stamp(g,'submarine',28,x,z,0); }, 28);
  placeLarge(palace, 46);
  placeLarge(temple, 48);
  placeLarge((x,z)=>house(x,z,{w:48,d:36,h:26,wall:0x43cba8,roof:0xffd23f}), 34);
  tryMany(coral, 8, 14);
  tryMany(shell, 8, 8);
  tryMany((x,z)=>person(x,z,0xffd2a8), 4, 10);
  fillSmall([coral, shell, (x,z)=>animal(x,z,'chick')], 92);
  addRares(2);
}
function dino(){
  placeLarge((x,z)=>volcano(x,z,1.15), 70, [[700,540]]);
  placeLarge((x,z)=>volcano(x,z,0.8), 50, [[1260,540]]);
  placeLarge(temple, 48, [[1200,820]]);
  placeLarge(temple, 48, [[760,820]]);
  placeLarge((x,z)=>house(x,z,{w:44,d:32,h:22,wall:0xc97a3a,roof:0x7a4a2a}), 30); // camp hut
  placeLarge((x,z)=>house(x,z,{w:40,d:30,h:20,wall:0xd4b479,roof:0x7a4a2a}), 28);
  placeLarge(longneck, 40, [[1320,740]]);
  placeLarge((x,z)=>animal(x,z,'dino'), 22);
  placeLarge((x,z)=>animal(x,z,'dino'), 22);
  placeLarge((x,z)=>house(x,z,{w:52,d:36,h:24,wall:0xc97a3a,roof:0x7a4a2a}), 32);
  placeLarge(temple, 48);
  tryMany(palm, 8, 18);
  tryMany((x,z)=>person(x,z,0xc97a3a), 5, 10);
  fillSmall([palm, (x,z)=>animal(x,z,'dino'), (x,z)=>person(x,z)], 92);
  addRares(2);
}
function sweet(){
  placeLarge((x,z)=>ginger(x,z,1.25), 50, [[700,540]]);
  placeLarge((x,z)=>ginger(x,z,1.0), 40, [[1260,540]]);
  placeLarge((x,z)=>ginger(x,z,0.9), 36, [[760,820]]);
  placeLarge((x,z)=>castle(x,z,false), 52, [[1200,820]]); // candy castle
  placeLarge(sweetshop, 40, [[1080,420]]);
  placeLarge((x,z)=>shop(x,z,{w:56,d:42,h:30,wall:0xffd23f,roof:0xff6b6b}), 36);
  placeLarge((x,z)=>lolly(x,z), 18);
  placeLarge((x,z)=>lolly(x,z), 18);
  placeLarge((x,z)=>lolly(x,z), 18);
  placeLarge((x,z)=>ginger(x,z,1.05), 40);
  placeLarge((x,z)=>shop(x,z,{w:60,d:44,h:32,wall:0x7ee07a,roof:0xff9bd2}), 36);
  tryMany(cupcake, 8, 10);
  tryMany((x,z)=>person(x,z,0xff9bd2), 6, 10);
  fillSmall([cupcake, lolly, (x,z)=>person(x,z)], 92);
  addRares(2);
}
function jungle(){
  placeLarge(temple, 48, [[1260,540]]);
  placeLarge(temple, 48, [[700,540]]);
  placeLarge(treehouse, 40);
  placeLarge(treehouse, 40);
  placeLarge(treehouse, 40);
  placeLarge((x,z)=>house(x,z,{w:50,d:38,h:24,wall:0xc97a3a,roof:0x7a4a2a}), 32); // lodge
  placeLarge(elephant, 32, [[1200,820]]);
  placeLarge(giraffe, 36, [[760,820]]);
  placeLarge(giraffe, 36);
  placeLarge(treehouse, 40);
  placeLarge((x,z)=>house(x,z,{w:52,d:38,h:26,wall:0x8a5a32,roof:0x2f9e44}), 34);
  placeLarge((x,z)=>house(x,z,{w:56,d:40,h:28,wall:0xc97a3a,roof:0x2f9e44}), 36, [[880,900]]);
  tryMany((x,z)=>tree(x,z,1.2+r()*0.8), 8, 22);
  tryMany(bush, 6, 12);
  tryMany((x,z)=>animal(x,z,'chick'), 4, 10);
  tryMany((x,z)=>person(x,z,0xc97a3a), 4, 10);
  fillSmall([bush, (x,z)=>tree(x,z,1.0+r()*0.7)], 92);
  addRares(2);
}
function north(){
  placeLarge(workshop, 60, [[1260,540]]);
  placeLarge((x,z)=>house(x,z,{w:44,d:34,h:26,wall:0xe9584e,roof:0x2fae8e}), 32); // elf house
  placeLarge((x,z)=>house(x,z,{w:40,d:32,h:24,wall:0x2fae8e,roof:0xe9584e}), 30);
  placeLarge((x,z)=>house(x,z,{w:42,d:32,h:24,wall:0xffd23f,roof:0xe9584e}), 30);
  placeLarge((x,z)=>igloo(x,z,1.4), 36, [[700,540]]);
  placeLarge((x,z)=>igloo(x,z,1.15), 30);
  placeLarge((x,z)=>igloo(x,z,1.0), 28);
  placeLarge((x,z)=>igloo(x,z,0.95), 26);
  placeLarge((x,z)=>barn(x,z,{w:56,d:36,h:26,wall:0xe6e8f2}), 32); // stables
  tryMany(snowman, 5, 16);
  tryMany(present, 8, 10);
  tryMany((x,z)=>animal(x,z,'penguin'), 6, 12);
  tryMany((x,z)=>person(x,z,0xe9584e), 5, 10);
  fillSmall([present, snowman, (x,z)=>animal(x,z,'penguin')], 92);
  addRares(2);
}
function farm(){
  placeLarge((x,z)=>barn(x,z,{w:80,d:54,h:40}), 50, [[700,540]]);
  placeLarge((x,z)=>barn(x,z,{w:64,d:44,h:32,wall:0xe95c9c}), 42, [[1260,540]]);
  placeLarge(farmhouse, 36, [[1080,420]]);
  placeLarge(silo, 40);
  placeLarge(silo, 40);
  placeLarge(stables, 32);
  placeLarge((x,z)=>house(x,z,{w:36,d:28,h:20,wall:0xc97a3a,roof:0x8a5a32}), 26); // shed
  placeLarge((x,z)=>house(x,z,{w:40,d:30,h:22,wall:0xfff3c8,roof:0xc97a3a}), 28);
  tryMany((x,z)=>tractor(x,z), 3, 20);
  tryMany((x,z)=>animal(x,z,'cow'), 4, 18);
  tryMany((x,z)=>animal(x,z,'sheep'), 4, 12);
  tryMany((x,z)=>animal(x,z,'pig'), 3, 12);
  tryMany((x,z)=>animal(x,z,'chick'), 4, 10);
  tryMany((x,z)=>person(x,z,0xc97a3a), 4, 10);
  tryMany(hay, 6, 14);
  fillSmall([hay, (x,z)=>animal(x,z,pick(['sheep','chick','pig'],r))], 92);
  addRares(2);
}
function fair(){
  placeLarge((x,z)=>ferris(x,z,1.5), 84, [[1200,820]]);
  placeLarge((x,z)=>carousel(x,z,1.6), 64, [[880,900]]);
  placeLarge((x,z)=>skelter(x,z,1.35), 64, [[700,540]]);
  placeLarge((x,z)=>tent(x,z,1.25), 52, [[760,820]]);
  placeLarge(bigtop, 64, [[1260,540]]);
  placeLarge((x,z)=>tent(x,z,1.15,0x4a90e2), 48, [[1080,420]]);
  placeLarge(funhouse, 50, [[980,900]]);
  placeLarge((x,z)=>shop(x,z,{w:56,d:40,h:28,wall:0xffd23f,roof:0xff6b6b}), 34, [[640,740]]);
  placeLarge((x,z)=>shop(x,z,{w:60,d:44,h:30,wall:0x4a90e2,roof:0xffd23f}), 36, [[1320,740]]);
  tryMany(stall, 5, 26);
  tryMany((x,z)=>person(x,z), 6, 10);
  fillSmall([(x,z)=>person(x,z)], 92);
  addRares(2);
}
const BUILDERS=[town,space,magical,undersea,dino,sweet,jungle,north,farm,fair];

function assignMovement(n,rr){
  const tracks=PATHS.map((P,i)=>i).filter(i=>PATHS[i].len>400&&(PATHS[i].loop||pathThrough(PATHS[i])));
  const paved=PATHS.map((P,i)=>i).filter(i=>PATHS[i].kind==='road'&&PATHS[i].len>800&&(PATHS[i].loop||pathThrough(PATHS[i])));
  const lanes=[];
  (n===0?paved:tracks).forEach(pi=>{lanes.push({pi,off:24,v:n===0?72:42});lanes.push({pi,off:-24,v:n===0?-64:-38});});
  let li=0,parked=0;
  for(let i=0;i<NE;i++){
    const e=E[i];
    if(ROAM.has(e.kind))roamInit(e,rr,SLOW.has(e.kind));
    else if(n===0&&ROAD.has(e.kind)){
      if(e.kind==='car'&&(parked++%2)){ /* leave some cars parked */ }
      else if(lanes.length){const ld=lanes[li++%lanes.length];putOnPath(e,ld.pi,ld.off,(li*97)%PATHS[ld.pi].len+rr()*30,ld.v);}
    }else if(n!==0&&TRACK.has(e.kind)){
      if(lanes.length){const ld=lanes[li++%lanes.length];const spd=(ld.v>0?1:-1)*(32+rr()*18);putOnPath(e,ld.pi,ld.off,(li*91)%PATHS[ld.pi].len+rr()*40,spd);}
      else roamInit(e,rr,1);
    }else if(e.kind==='tractor'&&n===0)roamInit(e,rr,1);
  }
}

const OBS=new Float32Array(MAXE*3);let NOB=0;
const GC=128,GX=WW/GC,GY=WH/GC,GN=GX*GY,gCount=new Int16Array(GN+1),gStart=new Int16Array(GN+1),gItems=new Int16Array(MAXE),eCell=new Int16Array(MAXE);
function gridBuild(){gCount.fill(0);for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall){eCell[i]=-1;continue;}let cx=(e.x/GC)|0,cy=(e.y/GC)|0;cx=cx<0?0:cx>=GX?GX-1:cx;cy=cy<0?0:cy>=GY?GY-1:cy;const c=cy*GX+cx;eCell[i]=c;gCount[c]++;}
 let s=0;for(let c=0;c<GN;c++){gStart[c]=s;s+=gCount[c];gCount[c]=0;}gStart[GN]=s;
 for(let i=0;i<NE;i++){const c=eCell[i];if(c<0)continue;gItems[gStart[c]+gCount[c]++]=i;}}

const BB=[];for(let i=0;i<10;i++)BB.push({on:0,t:0,x:0,y:0,s:0,vx:0,vy:0});
const SKR=[];for(let i=0;i<16;i++)SKR.push({on:0,t:0,x:0,y:0,s:0,vx:0,vy:0});
const SNW=[];for(let i=0;i<14;i++)SNW.push({on:0,t:0,x:0,y:0,s:0,vx:0,vy:0});
const YP=[],CP=[];for(let i=0;i<3;i++)YP.push({on:0,t:0,x:0,y:0,s:0,vx:0,vy:0});for(let i=0;i<5;i++)CP.push({on:0,t:0,x:0,y:0,s:0,vx:0,vy:0});
function spawn(pool,x,y,s){let best=pool[0];for(let i=0;i<pool.length;i++){if(!pool[i].on){best=pool[i];break;}if(pool[i].t>best.t)best=pool[i];}best.on=1;best.t=0;best.x=x;best.y=y;best.s=s;best.vx=0;best.vy=0;return best;}

function buildLevel(n,seed){
  if(!(seed>=0))seed=randSeed();L.seed=seed>>>0;r=rng(L.seed);const r0=(P.rw[0]&&n>=1)?60:30;
  clearWorld();buildPaths(n,r);
  let hx=980,hy=640;for(let k=0;k<48;k++){const x=100+r()*(WW-200),y=100+r()*(WH-200);if(!onRoad(x,y,r0+52)){hx=x;hy=y;break;}}
  hole_.x=hx;hole_.y=hy;hole_.r=hole_.rt=r0;nudgeHoleOffRoad();
  worldSetup(n);
  if(n===0)addTownLights();
  BUILDERS[n]();
  assignMovement(n,r);
  NOB=0;for(let i=0;i<NE;i++){const e=E[i];if(!e.mv&&e.s>=20){OBS[NOB*3]=e.x;OBS[NOB*3+1]=e.y;OBS[NOB*3+2]=e.s+10;NOB++;}}
  const ss=[];for(let i=0;i<NE;i++)ss.push(E[i].s);ss.sort((a,b)=>a-b);
  const maxs=ss[ss.length-1]||40,tg=Math.ceil(maxs/.95)+14,rest=ss.filter(v=>v<maxs-.5);L.maxS=maxs;
  const sim=gn=>{let rr2=r0;for(const s of rest){if(s>=rr2*.95)return 0;rr2=Math.min(190,Math.sqrt(rr2*rr2+gn*s*s));}return rr2;};
  let lo=.02,hi=8;for(let q=0;q<40;q++){const m=(lo+hi)/2;if(sim(m)>=tg)hi=m;else lo=m;}
  L.w=worldOf(n);L.total=L.left=NE;L.par=Math.round(22+NE*.38);L.worldDone=0;L.newRw=0;
  L.gain=hi*1.28;L.n=n;L.tg=tg;L.t=0;L.earned=0;L.winT=0;L.done=0;L.treat=pickTreat(L.seed);L.hint=-1;L.hintT=3.2;
  hole_.r=hole_.rt=r0;nudgeHoleOffRoad();
  for(const p of BB)p.on=0;for(const p of SKR)p.on=0;for(const p of SNW)p.on=0;for(const p of YP)p.on=0;for(const p of CP)p.on=0;
  moveAll(0);
  {const rr=r0*.95,hx=hole_.x,hy=hole_.y;let bd=1e12;for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall||e.s>=rr)continue;const d=(e.x-hx)**2+(e.y-hy)**2;if(d<bd){bd=d;L.hint=i;}}}
  syncMeshes();updateHoleVisual();updateCamera();
}

function lightAt(pi,s,dir){const P=PATHS[pi];for(const J of JUNCTS){for(const arm of J.arms){if(arm.pi!==pi)continue;const d=ahead(s,arm.s,dir,P.len,P.loop);if(d>0&&d<80){const ph=juncPhase(J,arm.group);if(ph!==2)return d;}}}return 0;}
function moveAll(dt){if(dt==null)dt=0;
 for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall)continue;
  if(e.mv==1&&e.pi!=null){const Pth=PATHS[e.pi],dir=e.v>=0?1:-1;let go=e.v;
   if(Pth.kind==='road'){const d=lightAt(e.pi,e.ps,dir);if(d&&d<70)go=0;}
   for(let k=0;k<NE;k++){const o=E[k];if(o===e||!o.alive||o.fall||o.mv!==1||o.pi!==e.pi||(o.off>0)!==(e.off>0))continue;
    const gap=ahead(e.ps,o.ps,dir,Pth.len,Pth.loop),need=e.s*.5+o.s*.5+18;if(gap<need){go=0;break;}if(gap<need+28)go=go*(gap-need)/28;}
   e.ps=((e.ps+go*dt)%Pth.len+Pth.len)%Pth.len;const q=pathAt(Pth,e.ps);e.x=q.x+q.nx*e.off;e.y=q.y+q.ny*e.off;e.rot=q.ang+(e.v<0?Math.PI:0);}
  else if(e.mv==3){let ang=e.ang,spd=e.spd;
   ang+=Math.sin(L.t*1.1+e.wob)*.55*dt;
   if(e.x<40)ang=0;else if(e.x>WW-40)ang=Math.PI;if(e.y<40)ang=Math.PI/2;else if(e.y>WH-40)ang=-Math.PI/2;
   for(let k=0;k<NE;k++){const o=E[k];if(o===e||!o.alive||o.fall||o.mv!==3)continue;const dx=e.x-o.x,dy=e.y-o.y,lim=e.s+o.s+22,d2=dx*dx+dy*dy;if(d2>0&&d2<lim*lim){ang=Math.atan2(dy,dx);break;}}
   const ax=e.x+Math.cos(ang)*(e.s+18),ay=e.y+Math.sin(ang)*(e.s+18);
   for(let k=0;k<NOB;k++){const ox=OBS[k*3],oy=OBS[k*3+1],or=OBS[k*3+2],dx=ax-ox,dy=ay-oy;if(dx*dx+dy*dy<or*or){ang=Math.atan2(e.y-oy,e.x-ox);break;}}
   e.ang=ang;e.x=Math.max(16,Math.min(WW-16,e.x+Math.cos(ang)*spd*dt));e.y=Math.max(16,Math.min(WH-16,e.y+Math.sin(ang)*spd*dt));}
 }
}
function catchUp(tEnd){L.t=0;const dt=STEP;while(L.t<tEnd-1e-6){const d=Math.min(dt,tEnd-L.t);L.t+=d;moveAll(d);}L.t=tEnd;}
function sizeN(){return 1+Math.floor((hole_.r-30)/10);}

const joy={on:0,id:-1,ox:0,oy:0,x:0,y:0};
let state='map',dirty=1,lastN=0,lastP=-1,hudDirty=1,trans=null,mT=0,afterRw=-1;
let ac=null,sndT=0;
function au(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();}
function tone(f1,f2,d,type,vol,dl){if(!ac)return;const t=ac.currentTime+(dl||0),o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(0.0001,t);gn.gain.exponentialRampToValueAtTime(vol,t+.02);gn.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02);}
function sYip(){tone(700,1000,.13,'triangle',.18);tone(950,1500,.22,'triangle',.18,.13);}
function sGulp(big){tone(big?260:420,big?90:180,big?.25:.12,'sine',.22);}
function sHappy(){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.18,'triangle',.16,i*.12));}

const LIGHTCOL=[0xe9584e,0xffd23f,0x2fae8e];
function step(dt){if(L.done)return;L.t+=dt;
 if(joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.sqrt(dx*dx+dy*dy),JR=70*hs;
  if(d>JR*1.4){joy.ox=joy.x-dx/d*JR*1.4;joy.oy=joy.y-dy/d*JR*1.4;}
  if(d>5){const sp=Math.min(1,(d-5)/JR)*(340+hole_.r*1.2);hole_.x+=dx/d*sp*dt;hole_.y+=dy/d*sp*dt;}}
 const hr=hole_.r;hole_.x=Math.max(hr*.5,Math.min(WW-hr*.5,hole_.x));hole_.y=Math.max(hr*.4,Math.min(WH-hr*.4,hole_.y));
 if(hole_.r<hole_.rt)hole_.r=Math.min(hole_.rt,hole_.r+dt*(20+(hole_.rt-hole_.r)*3));
 moveAll(dt);
 for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.kind!=='light'||e.j==null)continue;const k2=juncPhase(JUNCTS[e.j],e.grp);if(k2!==e.v2){e.v2=k2;if(e.lamp)e.lamp.material=mat(LIGHTCOL[k2]);}}
 gridBuild();
 const rad=hole_.r,hx=hole_.x,hy=hole_.y;let x0=((hx-rad)/GC)|0,x1=((hx+rad)/GC)|0,y0=((hy-rad)/GC)|0,y1=((hy+rad)/GC)|0;
 x0=x0<0?0:x0;y0=y0<0?0:y0;x1=x1>=GX?GX-1:x1;y1=y1>=GY?GY-1:y1;
 for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const c=cy*GX+cx;for(let j=gStart[c],je=gStart[c]+gCount[c];j<je;j++){const e=E[gItems[j]];
  if(e.s>=rad*.95)continue;const dx=e.x-hx,dy=(e.y-hy)/0.75;if(dx*dx+dy*dy<rad*rad*.8)swallow(e);}}
 for(let i=0;i<NE;i++){const e=E[i];if(e.fall){e.fall+=dt;if(e.fall>=.55){e.fall=0;e.alive=0;if(e.mesh)e.mesh.visible=false;}}}
 if(P.rw[2]){const mr=rad*2.4,mr2=mr*mr,lim=rad*.6,sp=(40+rad*.4)*dt;for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall||e.mv||e.s>=lim)continue;const dx=hx-e.x,dy=hy-e.y,d2=dx*dx+dy*dy;if(d2<mr2&&d2>1){const d=Math.sqrt(d2);e.x+=dx/d*sp;e.y+=dy/d*sp;}}}
 for(const b of BB)if(b.on){b.t+=dt;if(b.t>1.4)b.on=0;}
 for(const b of SKR)if(b.on){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=80*dt;if(b.t>0.8)b.on=0;}
 for(const b of SNW)if(b.on){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>1.3)b.on=0;}
 L.arrow=-1;if(L.hintT>0)L.hintT-=dt;if(L.left>0&&L.left<=3){let bd=1e12;for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall)continue;const d=(e.x-hx)**2+(e.y-hy)**2;if(d<bd){bd=d;L.arrow=i;}}}else if(L.hintT>0&&L.hint>=0){const e=E[L.hint];if(e&&e.alive&&!e.fall)L.arrow=L.hint;}
 for(const p of YP)if(p.on){p.t+=dt;if(p.t>1.2)p.on=0;}for(const p of CP)if(p.on){p.t+=dt;if(p.t>1)p.on=0;}
 const nn=sizeN(),pp=L.left;if(nn!==lastN||pp!==lastP){lastN=nn;lastP=pp;hudDirty=1;}
 if(L.left<=0&&!L.winT)L.winT=L.t;if(L.winT&&L.t-L.winT>.9)win();
}
function swallow(e){e.fall=.0001;e.fx=e.x;e.fy=e.y;const rt=hole_.rt;hole_.rt=Math.min(190,Math.sqrt(rt*rt+L.gain*e.s*e.s));
 P.coins+=e.c;L.earned+=e.c;spawn(CP,e.x,e.y-20,e.c);
 L.left--;if(P.skin===9)for(let i=0;i<3;i++)spawn(BB,hole_.x+(i-1)*hole_.r*.4,hole_.y-hole_.r*.2,i);
 if(P.rw[5])for(let i=0;i<5;i++){const p=spawn(SKR,e.x+(i-2)*6,e.y,i%6);p.vx=(i-2)*50;p.vy=-90-i*12;}
 if(P.skin===12)for(let i=0;i<4;i++){const p=spawn(SNW,hole_.x+(i-1.5)*hole_.r*.35,hole_.y-hole_.r*.15,0);p.vx=(i-1.5)*20;p.vy=-50-i*8;}
 const now=performance.now();if(e.kind==='person'){spawn(YP,e.x,e.y, (Math.random()*3)|0);if(now-sndT>90){sYip();sndT=now;}}
 else if(now-sndT>70){sndT=now;sGulp(e.s>30);}
 if(e.shadow)e.shadow.visible=false;
}
function win(){L.done=1;const st=L.t<=L.par?3:L.t<=L.par*1.7?2:1;
 if(isWorldLast(L.n)){const w=worldOf(L.n);L.worldDone=1;if(!P.rw[w]){P.rw[w]=1;L.newRw=1;}else L.newRw=0;const sg={1:8,3:9,4:10,6:11,7:12,9:13};if(sg[w]!=null)P.owned[sg[w]]=1;} L.stars=st;P.stars[L.n]=Math.max(P.stars[L.n],st);P.coins+=st*5;L.earned+=st*5;
 if(L.treat){if(L.treat.n){P.coins+=L.treat.n;L.earned+=L.treat.n;}if(L.treat.k==1&&L.treat.sk>=0){P.owned[L.treat.sk]=1;P.skin=L.treat.sk;}}
 saveP();clearRun();state='win';dirty=1;joy.on=0;sHappy();}

let saveT=0;
function saveRun(){if(state!=='play'&&state!=='pause')return;let d='';for(let i=0;i<NE;i++)d+=(E[i].alive&&!E[i].fall)?'1':'0';
 try{localStorage.setItem(RK,JSON.stringify({n:L.n,t:L.t,x:hole_.x,y:hole_.y,r:hole_.rt,e:L.earned,d:d,s:L.seed}));}catch(e){}saveP();}
function clearRun(){try{localStorage.removeItem(RK);}catch(e){}}
function resumeRun(){let s=null;try{s=JSON.parse(localStorage.getItem(RK));}catch(e){}if(!s||!(s.n>=0&&s.n<10))return false;
 buildLevel(s.n,s.s!=null?s.s:(s.seed!=null?s.seed:(1234+s.n*777)));for(let i=0;i<NE&&s.d&&i<s.d.length;i++)if(s.d[i]==='0'){E[i].alive=0;L.left--;if(E[i].mesh)E[i].mesh.visible=false;}if(s.t>0)catchUp(s.t);else L.t=0;hole_.x=s.x;hole_.y=s.y;hole_.r=hole_.rt=s.r;L.earned=s.e;
 hudDirty=1;state='pause';dirty=1;syncMeshes();updateHoleVisual();updateCamera();return true;}

function animateFall(e){
  const p=Math.min(1,e.fall/.5),ez=p*p,g=e.mesh;if(!g)return;
  g.position.x=e.fx+(hole_.x-e.fx)*ez;
  g.position.z=e.fy+(hole_.y-e.fy)*ez;
  g.position.y=(1-p)*Math.max(4,e.s*.15)-p*hole_.r*.45;
  g.rotation.x=(e.s&1?1:-1)*p*1.25;
  g.rotation.z=(e.s&2?1:-1)*p*0.9;
  const sc=1-.75*p;g.scale.setScalar(sc);
}
function syncMeshes(){
  for(let i=0;i<NE;i++){
    const e=E[i],g=e.mesh;if(!g)continue;
    if(!e.alive&&!e.fall){g.visible=false;continue;}
    g.visible=true;
    if(e.fall){animateFall(e);continue;}
    g.position.x=e.x;g.position.z=e.y;g.position.y=0;
    g.scale.setScalar(1);
    g.rotation.x=0;g.rotation.z=0;
    if(e.mv===1)g.rotation.y=-e.rot;
    else if(e.mv===3)g.rotation.y=-e.ang;
  }
}

// ---------- overlay UI (2D) ----------
let vw=0,vh=0,dpr=1,U=1,uox=0,uoy=0,hs=1,autoDpr=2,hudC=null;
function resize(){vw=window.innerWidth;vh=window.innerHeight;
 const raw=Math.min(window.devicePixelRatio||1,autoDpr,2);
 dpr=Math.max(1,raw);
 renderer.setPixelRatio(dpr);renderer.setSize(vw,vh,false);
 camera.aspect=vw/Math.max(1,vh);camera.updateProjectionMatrix();
 ui.width=Math.round(vw*dpr);ui.height=Math.round(vh*dpr);
 const u=Math.min(vw/1024,vh/768);U=u*dpr;uox=Math.round((vw-1024*u)/2*dpr);uoy=Math.round((vh-768*u)/2*dpr);
 hs=Math.max(1,Math.min(1.35,Math.min(vw,vh)/768));
 hudDirty=1;dirty=1;}

function R(x,a,b,w,h,f,r=6,lw=3){x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill();if(lw){x.lineWidth=lw;x.strokeStyle=O;x.stroke();}}
function C(x,a,b,r,f,lw=3){x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=f;x.fill();if(lw){x.lineWidth=lw;x.strokeStyle=O;x.stroke();}}
function T(x,t,a,b,s,f='#fff',al='center'){x.font='900 '+s+'px '+FONT;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';x.lineWidth=s/5;x.strokeStyle=O;x.strokeText(t,a,b);x.fillStyle=f;x.fillText(t,a,b);}
function star(x,a,b,r,f){x.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.48:r,an=-Math.PI/2+i*Math.PI/5;i?x.lineTo(a+q*Math.cos(an),b+q*Math.sin(an)):x.moveTo(a+q*Math.cos(an),b+q*Math.sin(an));}x.closePath();x.fillStyle=f;x.fill();x.lineWidth=3;x.strokeStyle=O;x.lineJoin='round';x.stroke();}
function padlock(x,a,b,s,f='#9b93ad'){x.beginPath();x.arc(a,b-s*.15,s*.36,Math.PI,0);x.lineTo(a+s*.36,b+s*.1);x.moveTo(a-s*.36,b+.1);x.lineTo(a-s*.36,b-s*.15);x.lineWidth=s*.16;x.strokeStyle=O;x.lineCap='round';x.stroke();R(x,a-s*.55,b,s*1.1,s*.8,f,s*.14,3);C(x,a,b+s*.33,s*.1,O,0);x.fillRect(a-s*.04,b+s*.33,s*.08,s*.25);}
function coin(x,a,b,r){C(x,a,b,r,'#ffd23f');C(x,a,b,r*.5,'#f5b301',0);}
function playIcon(x,a,b,s){x.beginPath();x.moveTo(a-s*.35,b-s*.45);x.lineTo(a+s*.5,b);x.lineTo(a-s*.35,b+s*.45);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=4;x.strokeStyle=O;x.lineJoin='round';x.stroke();}
function homeIcon(x,a,b,s){x.beginPath();x.moveTo(a-s*.55,b-.02);x.lineTo(a,b-s*.5);x.lineTo(a+s*.55,b-.02);x.closePath();x.fillStyle='#ff7a6b';x.fill();x.lineWidth=4;x.strokeStyle=O;x.lineJoin='round';x.stroke();R(x,a-s*.38,b-.04,s*.76,s*.5,'#fff',3,4);R(x,a-s*.1,b+s*.16,s*.2,s*.3,'#7a4a2a',2,2);}
function tick(x,a,b,s){x.beginPath();x.moveTo(a-s*.4,b);x.lineTo(a-s*.1,b+s*.3);x.lineTo(a+s*.45,b-s*.35);x.lineCap='round';x.lineJoin='round';x.lineWidth=s*.3;x.strokeStyle=O;x.stroke();x.lineWidth=s*.16;x.strokeStyle='#fff';x.stroke();}
function hole2(x,a,b,r,tilt,sk){x.save();x.translate(a,b);x.scale(1,tilt);C(x,0,0,r+7,sk[1],4);C(x,0,0,r,sk[0],0);x.beginPath();x.arc(0,0,r,Math.PI,TAU);x.fillStyle=sk[3];x.fill();x.restore();}
function rimRing(x,R,sk){const ro=R*1.2,mid=R*1.1,lw=Math.max(2.5,R*.05);
 x.beginPath();x.arc(0,0,ro,0,TAU);x.arc(0,0,R,0,TAU,true);x.fillStyle=sk[1];x.fill();
 x.lineCap='butt';x.lineWidth=R*.12;x.strokeStyle=sk[0];const n=14,seg=TAU/n;
 for(let i=0;i<n;i++){x.beginPath();x.arc(0,0,mid,i*seg,i*seg+seg*.55);x.stroke();}
 C(x,mid,0,R*.07,sk[1]==='#fff'||sk[1]==='#ffffff'?'#ffd23f':'#fff',0);
 x.lineWidth=lw;x.strokeStyle=O;x.beginPath();x.arc(0,0,ro,0,TAU);x.stroke();x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();}
function holeInner(x,a,b,r,tilt,sk){x.save();x.translate(a,b);x.scale(1,tilt);C(x,0,0,r,sk[0],0);x.beginPath();x.arc(0,0,r,Math.PI,TAU);x.fillStyle=sk[3];x.fill();x.restore();}
function drawRimAt(x,a,b,r,sk){x.save();x.translate(a,b);x.scale(1,.75);x.rotate(-performance.now()/1000*SPIN);rimRing(x,r/1.2,SKINS[sk===0?P.skin:sk]);x.restore();}

const TMX=22,TGAP=16,TITY=102,TIBOT=22;
const TW=(1024-2*TMX-4*TGAP)/5,TH=(768-TITY-TIBOT-TGAP)/2;
function tileRect(i){const c=i%5,r=(i/5)|0;return[TMX+c*(TW+TGAP),TITY+r*(TH+TGAP),TW,TH];}
function hitWorldTile(p){for(let i=0;i<10;i++){const[a,b,w,h]=tileRect(i);if(p[0]>=a&&p[0]<=a+w&&p[1]>=b&&p[1]<=b+h)return i;}return-1;}
const MP=new Array(10);
(function(){for(let i=0;i<10;i++){const[a,b,w,h]=tileRect(i);MP[i]=[a+w/2,b+h*.55];}})();
function midRunN(){
  try{const s=JSON.parse(localStorage.getItem(RK));if(s&&s.n>=0&&s.n<10)return s.n;}catch(e){}
  if(L&&L.n>=0&&L.n<10&&!L.done&&NE>0&&(state==='pause'||state==='play'))return L.n;
  return-1;
}
function worldIcon(x,w,s){
  x.save();x.lineJoin='round';x.lineCap='round';
  if(w===0){C(x,18,28,22,'#5fae4a',0);R(x,-36,-4,72,44,'#fff3e0',8,4);x.beginPath();x.moveTo(-44,-4);x.lineTo(0,-40);x.lineTo(44,-4);x.closePath();x.fillStyle='#e9584e';x.fill();x.lineWidth=4;x.strokeStyle=O;x.stroke();R(x,-10,10,20,24,'#7fd0f0',4,3);}
  else if(w===1){C(x,-6,4,28,'#6b7cff',4);C(x,-14,-4,10,'#cfd3ff',0);C(x,36,-28,7,'#ffd23f',0);C(x,28,32,5,'#fff',0);x.beginPath();x.moveTo(10,22);x.lineTo(42,8);x.lineTo(22,36);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=3;x.strokeStyle=O;x.stroke();}
  else if(w===2){R(x,-16,0,32,40,'#fff',6,4);R(x,-28,18,56,22,'#d9c8ff',8,4);x.beginPath();x.moveTo(-22,0);x.lineTo(0,-36);x.lineTo(22,0);x.closePath();x.fillStyle='#a78bfa';x.fill();x.lineWidth=4;x.strokeStyle=O;x.stroke();star(x,30,-20,10,'#ffd23f');star(x,-34,-12,7,'#ffd23f');}
  else if(w===3){C(x,-8,8,26,'#ffb54f',4);C(x,-16,0,8,'#fff',0);C(x,28,10,16,'#7ee07a',3);C(x,40,10,7,'#7ee07a',3);C(x,16,-28,6,'#e6f6ff',0);C(x,-30,-22,4,'#e6f6ff',0);C(x,4,-36,5,'#e6f6ff',0);}
  else if(w===4){x.beginPath();x.moveTo(-40,28);x.quadraticCurveTo(-10,-36,8,-8);x.quadraticCurveTo(18,-28,36,-18);x.quadraticCurveTo(22,0,10,6);x.lineTo(16,28);x.closePath();x.fillStyle='#5cb86a';x.fill();x.lineWidth=4;x.strokeStyle=O;x.stroke();C(x,8,-10,7,'#2b2140',0);C(x,11,-12,2.5,'#fff',0);}
  else if(w===5){R(x,-22,4,44,28,'#fff',8,4);R(x,-28,-8,56,20,'#ff9bd2',10,4);C(x,0,-22,10,'#e9584e',3);['#ff6b6b','#ffd84a','#7ee07a','#4a90e2'].forEach((c,i)=>R(x,-18+i*12,16,8,4,c,2,0));}
  else if(w===6){C(x,-16,-6,22,'#3a8a48',4);C(x,16,-16,18,'#5cb86a',4);C(x,4,6,16,'#2d6a38',4);R(x,-6,16,12,28,'#7a5a32',4,3);}
  else if(w===7){C(x,0,10,24,'#fff',4);C(x,0,-22,18,'#fff',4);C(x,-8,-26,3,O,0);C(x,8,-26,3,O,0);x.beginPath();x.arc(0,-18,6,0,Math.PI);x.lineWidth=3;x.strokeStyle=O;x.stroke();R(x,-16,6,32,8,'#e9584e',4,3);C(x,0,10,4,'#f5b301',0);}
  else if(w===8){R(x,-30,0,60,36,'#e9584e',4,4);x.beginPath();x.moveTo(-38,0);x.lineTo(0,-32);x.lineTo(38,0);x.closePath();x.fillStyle='#c23520';x.fill();x.lineWidth=4;x.strokeStyle=O;x.stroke();R(x,-8,16,16,20,'#7a4a2a',3,3);C(x,26,28,12,'#c8e878',3);}
  else{C(x,0,4,34,'#fff',4);for(let i=0;i<8;i++){const a=i*TAU/8;C(x,Math.cos(a)*28,4+Math.sin(a)*28,7,'#ff6b6b',3);}C(x,0,4,10,'#ffd23f',3);}
  x.restore();
}

function labelCol(w){return (w===0||w===1||w===3||w===6)?'#fff':O;}
function bg(col){uix.setTransform(1,0,0,1,0,0);uix.fillStyle=col;uix.fillRect(0,0,ui.width,ui.height);uix.setTransform(U,0,0,U,uox,uoy);uix.lineJoin='round';uix.lineCap='round';}
function coinPill(){R(uix,20,18,170,60,'#fff',30,4);coin(uix,55,48,16);T(uix,''+P.coins,125,48,30,'#f5b301');}
function nextLevel(){for(let i=0;i<10;i++)if(!P.stars[i])return i;return -1;}
function dashM(x,pts){x.setLineDash([2,18]);x.lineWidth=9;x.strokeStyle='#fff';x.lineJoin='round';x.lineCap='round';x.beginPath();pts.forEach((pt,i)=>i?x.lineTo(pt[0],pt[1]):x.moveTo(pt[0],pt[1]));x.stroke();x.setLineDash([]);x.lineCap='round';}

function renderMap(){bg('#7fd0f0');const x=uix;T(x,'Black Hole 3D',512,44,36,'#fff');
 const mid=midRunN();
 for(let i=0;i<10;i++){
  const[a,b,wid,h]=tileRect(i);
  R(x,a,b+10,wid,h-10,WLIP[i],32,4);R(x,a,b,wid,h-10,WCOL[i],32,4);
  x.save();x.translate(a+wid/2,b+h*.46);x.scale(1.35,1.35);worldIcon(x,i);x.restore();
  T(x,WN[i],a+wid/2,b+h-32,15,labelCol(i));
  if(P.stars[i]>0){C(x,a+wid-28,b+26,18,'#2fae8e',3);star(x,a+wid-28,b+26,12,'#ffd23f');}
  if(mid===i){C(x,a+28,b+26,16,'#ffd23f',3);playIcon(x,a+30,b+26,18);}
 }
 coinPill();R(x,884,8,124,74,'#7b3fe4',26,4);hole2(x,946,45,24,.7,SKINS[P.skin]);}

function renderGlobe(t){bg('#2a2f6b');const x=uix;for(let i=0;i<80;i++){x.fillStyle='#cfd3ff';x.fillRect((i*197)%1024,(i*113)%768,3,3);}
 T(x,'World complete!',512,52,36,'#ffd23f');
 const a0=-t*.5,cx=512,cy=368,R0=168;C(x,cx,cy,R0+6,'#fff',5);
 for(let i=0;i<10;i++){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R0,a0+i*TAU/10,a0+(i+1)*TAU/10);x.closePath();x.fillStyle=P.rw[i]?GL[i][0]:GL[i][1];x.fill();x.lineWidth=3;x.strokeStyle=O;x.stroke();}
 for(let i=0;i<10;i++){const a=a0+(i+.5)*TAU/10,bx=cx+Math.cos(a)*240,by=cy+Math.sin(a)*240,on=!!P.rw[i];C(x,bx,by,32,on?'#fff':'#b8b4c8',4);
  T(x,WN[i],bx,by+48,11,on?'#ffd23f':'#cfd3e6');
  if(on){C(x,bx+22,by-22,12,'#2fae8e',3);tick(x,bx+22,by-22,16);}else padlock(x,bx+20,by-20,16,'#8a849c');}
 for(let i=0;i<10;i++)star(x,512-9*26/2+i*26,742,11,P.rw[i]?'#ffd23f':'#4a4f8b');
 C(x,930,700,48,'#2fae8e',5);playIcon(x,940,700,54);}

function rwIcon(x,w){if(w==0){holeInner(x,-70,0,22,.75,SKINS[P.skin]);x.beginPath();x.moveTo(-38,-14);x.lineTo(-14,0);x.lineTo(-38,14);x.closePath();x.fillStyle='#ffd23f';x.fill();x.strokeStyle=O;x.lineWidth=3;x.stroke();drawRimAt(x,48,0,56,0);holeInner(x,48,0,56,.75,SKINS[P.skin]);}
 else if(w==2){holeInner(x,-40,0,40,.75,SKINS[P.skin]);R(x,20,-40,80,80,'#ff6b6b',10,4);}
 else if(w==5){holeInner(x,0,10,50,.75,SKINS[P.skin]);['#ff6b6b','#ffd84a','#7ee07a','#4a90e2','#ff9bd2','#fff'].forEach((c,i)=>{const a=i*TAU/6;R(x,Math.cos(a)*70-6,Math.sin(a)*54-4,14,7,c,3,0);});}
 else if(w==8){for(const q of[[-70,10],[-10,20],[60,6]]){C(x,q[0],q[1],28,'#ffe08a',0);C(x,q[0],q[1],16,'#fff',3);}}
 else{const sk=({1:8,3:9,4:10,6:11,7:12,9:13})[w]||P.skin;drawRimAt(x,0,0,80,sk);holeInner(x,0,0,80,.75,SKINS[sk]);}}
function renderReward(t){bg('#ffe9a8');const x=uix;for(let i=0;i<16;i++){x.beginPath();x.moveTo(512,384);x.arc(512,384,900,i*TAU/16+t*.2,(i+.5)*TAU/16+t*.2);x.closePath();x.fillStyle='#fff3c8';x.fill();}
 const w=worldOf(L.n),sc=t<.35?.4+t/.35*.6+Math.sin(t/.35*Math.PI)*.12:1;x.save();x.translate(512,384);x.scale(sc,sc);
 R(x,-190,-250,380,500,RWCOL[w],36,6);R(x,-166,-170,332,340,'#fff',26,5);x.save();rwIcon(x,w);x.restore();
 C(x,0,-250,44,'#fff',5);star(x,0,-250,28,'#ffd23f');T(x,RWNAME[w],0,200,22,O);x.restore();
 if(t>.6){C(x,512,690,48,'#2fae8e',5);playIcon(x,522,690,56);}}

function skinCard(n){return [124+(n%5)*194,200+Math.floor(n/5)*185];}
function renderSkins(){bg('#6b3fd6');const x=uix;for(let i=0;i<20;i++)C(x,(i*137)%1024,(i*251)%768,30,'#7a4fe0',0);
 coinPill();R(x,944,18,64,64,'#fff',32,4);x.beginPath();x.moveTo(962,36);x.lineTo(990,64);x.moveTo(990,36);x.lineTo(962,64);x.lineWidth=7;x.strokeStyle=O;x.stroke();
 SKINS.forEach((sk,n)=>{const[a,b]=skinCard(n),own=P.owned[n],sel=P.skin==n,can=P.coins>=sk[2];
  R(x,a-88,b-100,176,210,sel?'#ffd23f':'#fff',30,5);
  x.save();x.translate(a,b-10);x.scale(1,.75);x.rotate(-performance.now()/1000*SPIN);rimRing(x,50,sk);x.restore();holeInner(x,a,b-10,50,.75,sk);
  if(sel){C(x,a,b+83,20,'#2fae8e',3);tick(x,a,b+83,26);}
  else if(own){C(x,a,b+83,18,'#e5ddf5',3);}
  else if(sk[2]<0){R(x,a-55,b+66,110,34,'#e5ddf5',17,3);star(x,a-22,b+83,13,'#cfc8dc');padlock(x,a+18,b+80,22,'#cfc8dc');}
  else if(can){R(x,a-55,b+66,110,34,'#ffd23f',17,3);coin(x,a-30,b+83,10);T(x,''+sk[2],a+12,b+83,22,'#fff');}
  else{R(x,a-55,b+66,110,34,'#e5ddf5',17,3);padlock(x,a-30,b+80,22,'#cfc8dc');T(x,''+sk[2],a+14,b+83,20,'#9b93ad');}});}

function overlayPanel(){uix.setTransform(1,0,0,1,0,0);uix.globalAlpha=.45;uix.fillStyle=O;uix.fillRect(0,0,ui.width,ui.height);uix.globalAlpha=1;uix.setTransform(U,0,0,U,uox,uoy);uix.lineJoin='round';R(uix,262,174,500,420,'#fff',40,6);}
function toScreen(x,z,y){_wp.set(x,y||0,z).project(camera);return[(_wp.x*.5+.5)*vw,(-_wp.y*.5+.5)*vh];}

function renderPlayUI(){
  uix.setTransform(1,0,0,1,0,0);uix.clearRect(0,0,ui.width,ui.height);
  uix.setTransform(dpr,0,0,dpr,0,0);
  // HUD
  R(uix,12,12,210,118,'#fff',22,4);
  T(uix,'Hole '+sizeN(),117,36,22,O);
  T(uix,L.left+' left',117,64,20,O);
  coin(uix,36,98,12);T(uix,''+P.coins,90,98,22,'#f5b301','left');
  // pause
  const ps=80*hs;R(uix,vw-ps-8*hs,10*hs,ps,ps,'#fff',18,4);
  uix.fillStyle=O;uix.fillRect(vw-ps-8*hs+ps*.3,10*hs+ps*.28,ps*.12,ps*.44);uix.fillRect(vw-ps-8*hs+ps*.58,10*hs+ps*.28,ps*.12,ps*.44);
  // YIPPEE + coins
  for(const p of YP)if(p.on){const sc=toScreen(p.x,p.y,30);const a=p.t>.8?Math.max(0,(1.2-p.t)/.4):1;uix.globalAlpha=a;T(uix,'YIPPEE!',sc[0],sc[1]-p.t*40,28,'#ffd23f');uix.globalAlpha=1;}
  for(const p of CP)if(p.on){const sc=toScreen(p.x,p.y,20);const a=p.t>.6?Math.max(0,(1-p.t)/.4):1;uix.globalAlpha=a;T(uix,'+'+p.s,sc[0],sc[1]-p.t*30,18,'#f5b301');uix.globalAlpha=1;}
  // helper arrow
  if(L.arrow>=0){const e=E[L.arrow],sc=toScreen(e.x,e.y,e.s+8),W=vw,H=vh,m=70*hs,bo=Math.abs(Math.sin(L.t*5))*12*hs;let ax,ay,an;
   if(sc[0]>m*.5&&sc[0]<W-m*.5&&sc[1]>m*1.6&&sc[1]<H-m*.5){an=Math.PI/2;ax=sc[0];ay=sc[1]-40*hs-bo;}
   else{const cx=W/2,cy=H/2,dx=sc[0]-cx,dy=sc[1]-cy;an=Math.atan2(dy,dx);const tx=dx?((dx>0?W-m:m)-cx)/dx:1e9,ty=dy?((dy>0?H-m:m*1.6)-cy)/dy:1e9,t=Math.min(tx,ty);ax=cx+dx*t-Math.cos(an)*bo;ay=cy+dy*t-Math.sin(an)*bo;}
   uix.save();uix.translate(ax,ay);uix.rotate(an);uix.beginPath();uix.moveTo(18*hs,0);uix.lineTo(-14*hs,12*hs);uix.lineTo(-14*hs,-12*hs);uix.closePath();uix.fillStyle='#ffd23f';uix.fill();uix.lineWidth=3;uix.strokeStyle=O;uix.stroke();uix.restore();}
  if(joy.on){uix.globalAlpha=.55;uix.beginPath();uix.arc(joy.ox,joy.oy,70*hs,0,TAU);uix.lineWidth=5;uix.strokeStyle='#ffffff';uix.stroke();uix.beginPath();uix.arc(joy.x,joy.y,26*hs,0,TAU);uix.fillStyle='#ffffff';uix.fill();uix.lineWidth=3;uix.strokeStyle=O;uix.stroke();uix.globalAlpha=1;}
  if(P.rw[8]&&L.left>0&&L.left<=3){uix.globalAlpha=.35+.25*Math.abs(Math.sin(L.t*4));for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall)continue;const s=toScreen(e.x,e.y,e.s);C(uix,s[0],s[1],18+e.s*.2,'#ffe08a',0);}uix.globalAlpha=1;}
}
function worldsBtnRect(){return[332,458,360,108];}
function renderPause(){renderWorld();renderPlayUI();uix.setTransform(U,0,0,U,uox,uoy);overlayPanel();
 C(uix,512,318,92,'#2fae8e',6);playIcon(uix,524,318,110);
 const[bx,by,bw,bh]=worldsBtnRect();R(uix,bx,by,bw,bh,'#ffd23f',28,6);
 const tw=26,th=28,g=6,gw=5*tw+4*g,gh=2*th+g,mx=bx+(bw-gw)/2,my=by+16;
 for(let i=0;i<10;i++){const c=i%5,r=(i/5)|0;R(uix,mx+c*(tw+g),my+r*(th+g),tw,th,WCOL[i],6,3);}
 T(uix,'Worlds',512,by+bh-16,16,O);}

function renderWin(){renderWorld();renderPlayUI();uix.setTransform(U,0,0,U,uox,uoy);overlayPanel();T(uix,'YIPPEE!',512,226,64,'#ffd23f');for(let s=0;s<3;s++)star(uix,422+s*90,318,36,s<L.stars?'#ffd23f':'#e5ddf5');
 R(uix,300,378,170,54,'#fff',27,4);coin(uix,330,405,14);T(uix,'+'+L.earned,400,405,28,'#f5b301');
 const tr=L.treat||{k:0,n:0,sk:-1};R(uix,490,378,230,54,'#fff3c8',27,4);
 if(tr.k==1&&tr.sk>=0){T(uix,'New look!',605,405,22,O);}
 else if(tr.k==2){star(uix,545,405,18,'#ffd23f');coin(uix,625,405,12);T(uix,'+'+tr.n,668,405,22,'#f5b301');}
 else{coin(uix,545,405,16);T(uix,'+'+tr.n,640,405,28,'#f5b301');}
 C(uix,L.n<9?430:512,520,48,'#ffd23f',5);homeIcon(uix,L.n<9?430:512,523,58);if(L.n<9){C(uix,600,520,52,'#2fae8e',5);playIcon(uix,610,520,60);}}

function renderWorld(){syncMeshes();updateHoleVisual();updateCamera();renderer.render(scene,camera);}
function renderScreen(){if(state==='map'){uix.setTransform(1,0,0,1,0,0);renderMap();}else if(state==='skins')renderSkins();else if(state==='pause')renderPause();else if(state==='win')renderWin();else if(state==='globe')renderGlobe(mT);else if(state==='reward')renderReward(mT);}

function toLogical(cx,cy){return [(cx*dpr-uox)/U,(cy*dpr-uoy)/U];}
function near(p,a,b,r){const dx=p[0]-a,dy=p[1]-b;return dx*dx+dy*dy<r*r;}
function startLevel(n,seed){buildLevel(n,seed);state='play';joy.on=0;hudDirty=1;lastN=-1;saveRun();}
function playLevel(n){
  n=worldOf(n);trans=null;
  const mid=midRunN();
  if(mid===n){
    if(L&&L.n===n&&!L.done&&NE>0){state='play';joy.on=0;hudDirty=1;dirty=1;return;}
    if(resumeRun()){state='play';hudDirty=1;dirty=1;return;}
  }
  clearRun();startLevel(n);
}
function goMap(){state='map';dirty=1;joy.on=0;}
function hitWorldsBtn(p){const[a,b,w,h]=worldsBtnRect();return p[0]>=a&&p[0]<=a+w&&p[1]>=b&&p[1]<=b+h;}
function pauseRect(){const s=80*hs;return [vw-s-8*hs,10*hs,s,s];}
function pause(){if(state!=='play')return;state='pause';joy.on=0;dirty=1;saveRun();}

let fpsOn=0,fpsTaps=0,fpsTapT=0;
const fpsEl=document.getElementById('fps');
function tapFps(cx,cy){if(cx>90||cy<vh-90)return false;const now=performance.now();if(now-fpsTapT>2000)fpsTaps=0;fpsTapT=now;fpsTaps++;if(fpsTaps>=3){fpsOn=!fpsOn;fpsEl.style.display=fpsOn?'block':'none';fpsTaps=0;}return true;}

ui.addEventListener('pointerdown',ev=>{ev.preventDefault();au();const cx=ev.clientX,cy=ev.clientY,p=toLogical(cx,cy);
 if(tapFps(cx,cy)&&state==='play')return;
 if(state==='play'){const rct=pauseRect();if(cx>rct[0]-10&&cy<rct[1]+rct[3]+10){pause();return;}
  if(!joy.on){joy.on=1;joy.id=ev.pointerId;joy.ox=joy.x=cx;joy.oy=joy.y=cy;try{ui.setPointerCapture(ev.pointerId);}catch(e){}}return;}
 if(state==='map'){if(p[0]>870&&p[1]<95){state='skins';dirty=1;return;}const wi=hitWorldTile(p);if(wi>=0)playLevel(wi);return;}
 if(state==='globe'){if(mT>.5){state='reward';mT=0;sHappy();}return;}
 if(state==='reward'){if(mT>.6){if(afterRw>=0)playLevel(afterRw);else goMap();}return;}
 if(state==='skins'){if(p[0]>920&&p[1]<100){goMap();return;}for(let n=0;n<14;n++){const[a,b]=skinCard(n);if(Math.abs(p[0]-a)<90&&Math.abs(p[1]-b-5)<110){
   if(P.owned[n]){P.skin=n;sGulp(0);}else if(SKINS[n][2]>=0&&P.coins>=SKINS[n][2]){P.coins-=SKINS[n][2];P.owned[n]=1;P.skin=n;sHappy();}else tone(220,200,.15,'sine',.12);saveP();hudDirty=1;dirty=1;return;}}return;}
 if(state==='pause'){if(near(p,512,318,110)){state='play';hudDirty=1;return;}if(hitWorldsBtn(p)){saveRun();goMap();}return;}
 if(state==='win'){const hx=L.n<9?430:512;let go=-2;if(near(p,hx,515,70))go=-1;else if(L.n<9&&near(p,600,515,72))go=L.n+1;if(go==-2)return;
  if(L.worldDone){afterRw=go;state='globe';mT=0;dirty=1;sHappy();return;}if(go<0)goMap();else playLevel(go);}},{passive:false});
ui.addEventListener('pointermove',ev=>{if(joy.on&&ev.pointerId===joy.id){joy.x=ev.clientX;joy.y=ev.clientY;}});
function up(ev){if(joy.on&&ev.pointerId===joy.id)joy.on=0;}
ui.addEventListener('pointerup',up);ui.addEventListener('pointercancel',up);
['touchstart','touchmove','gesturestart','dblclick','contextmenu'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();saveRun();}});
window.addEventListener('pagehide',saveRun);
window.addEventListener('resize',()=>{resize();});

const PERF={dt:new Float32Array(1200),cpu:new Float32Array(1200),i:0,n:0};
let last=0,acc=0,TS=1,dprCheck=0;
function adaptDpr(){
  const n=Math.min(PERF.n,120);if(n<40)return;
  const i0=(PERF.i-n+1200)%1200;let mid=[];for(let k=0;k<n;k++)mid.push(PERF.dt[(i0+k)%1200]);mid.sort((a,b)=>a-b);
  const p50=mid[mid.length>>1];
  if(p50>24&&autoDpr>1){autoDpr=Math.max(1,+(autoDpr-0.35).toFixed(2));resize();}
  else if(p50<14&&autoDpr<2&&(window.devicePixelRatio||1)>autoDpr){autoDpr=Math.min(2,+(autoDpr+0.25).toFixed(2));resize();}
}
function frame(ts){requestAnimationFrame(frame);const c0=performance.now();
 if(state==='play'){let dt=last?(ts-last)/1000:STEP;if(dt>.1)dt=.1;acc+=dt*TS;while(acc>=STEP){step(STEP);acc-=STEP;}if(state==='play'){renderWorld();renderPlayUI();}else dirty=1;
  saveT+=dt;if(saveT>1.5){saveT=0;saveRun();}
  const c1=performance.now();if(last){PERF.dt[PERF.i]=ts-last;PERF.cpu[PERF.i]=c1-c0;PERF.i=(PERF.i+1)%1200;PERF.n++;}
  if(fpsOn){const i=(PERF.i+1199)%1200,ms=PERF.dt[i]||16.7;fpsEl.textContent=Math.round(1000/Math.max(8,ms))+' fps · dpr '+dpr.toFixed(2);}
  dprCheck+=dt;if(dprCheck>2){dprCheck=0;adaptDpr();}}
 if(state==='skins'||state==='globe'||state==='reward'||trans){dirty=1;const dt=last?Math.min(.1,(ts-last)/1000):0;mT+=dt;if(trans){trans.t+=dt;if(trans.t>1.7){const n=trans.n;trans=null;startLevel(n);}}}
 if(state!=='play'&&dirty){dirty=0;renderScreen();}
 last=ts;}

function summaryLevel(){
  const kinds={};let landmarks=0,large=0;
  for(let i=0;i<NE;i++){const e=E[i];kinds[e.kind]=(kinds[e.kind]||0)+1;if(LAND.has(e.kind))landmarks++;if(e.s>=32||LAND.has(e.kind))large++;}
  return {world:L.w,name:WN[L.w],count:NE,maxS:L.maxS,large,landmarks,kinds,cap:MAX_ITEMS,holeCanGrowTo:L.tg,left:L.left};
}

resize();if(!resumeRun())state='map';dirty=1;requestAnimationFrame(frame);

window.__mh={draw(){renderer.render(scene,camera);},setCam(x,z,h,dist){camLock=1;const H=h==null?220:h,D=dist==null?260:dist;camera.position.set(x+10,H,z+D);camera.lookAt(_look.set(x,Y_HOLE,z));renderer.render(scene,camera);},freeCam(){camLock=0;updateCamera();renderer.render(scene,camera);},placeHole(x,z){hole_.x=x;hole_.y=z;updateHoleVisual();if(!camLock)updateCamera();syncMeshes();},get bubbles(){let n=0;for(const b of BB)n+=b.on;return n;},get sprinkles(){let n=0;for(const b of SKR)n+=b.on;return n;},get flakes(){let n=0;for(const b of SNW)n+=b.on;return n;},set speed(v){TS=v;},get trans(){return trans;},MP:MP,E:E,get NE(){return NE;},hole:hole_,L:L,P:P,PERF:PERF,get state(){return state;},NLEV:10,worldOf,get PATHS(){return PATHS;},get JUNCTS(){return JUNCTS;},onRoad,juncPhase,ahead,start:(n,seed)=>startLevel(n,seed),save:saveRun,summary:summaryLevel,
 sig(){let o='';for(let i=0;i<NE;i++){const e=E[i];if(e.mv==1)o+=e.kind+',m1,'+((e.ps||0)|0)+','+(e.y|0)+','+(e.rare||0)+';';else if(e.mv==3)o+=e.kind+',m3,'+(e.x|0)+','+(e.y|0)+','+(e.rare||0)+';';else o+=e.kind+','+(e.x|0)+','+(e.y|0)+','+(e.rare||0)+';';}return o;},
 tick(n){for(let i=0;i<n;i++)step(STEP);syncMeshes();},finish(){if(L.left<=0&&!L.done)win();},
 clear(remain=0){hole_.r=hole_.rt;let g2=0;while(L.left>remain&&g2++<500){const r=hole_.rt;hole_.r=r;let best=null,bs=1e9,bd=1e9;for(let i=0;i<NE;i++){const e=E[i];if(!e.alive||e.fall||e.s>=r*.95)continue;const d=(e.x-hole_.x)**2+(e.y-hole_.y)**2;if(e.s<bs||(e.s===bs&&d<bd)){best=e;bs=e.s;bd=d;}}if(!best)break;hole_.x=best.x;hole_.y=best.y;swallow(best);}syncMeshes();updateHoleVisual();return {left:L.left,r:+hole_.rt.toFixed(1),stuck:L.left>0,maxR:190};}};
})();
