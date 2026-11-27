const ISL=[50,115,1080,545];
const BOX=[70,135,1040,500];

function skyDots(n,col,sz,sd){const r=seed(sd);for(let i=0;i<n;i++){x.fillStyle=col;const s=sz*(.5+r());x.fillRect(r()*W,r()*(ISL[1]+20),s,s);}}
function clouds(sd,col='#fff'){const r=seed(sd);for(let i=0;i<8;i++){const a=r()*W,b=20+r()*90;C(a,b,22,col,0);C(a+24,b+5,16,col,0);C(a-20,b+6,14,col,0);}}
function groundDots(sd,col,n=28){const r=seed(sd);for(let i=0;i<n;i++)C(ISL[0]+30+r()*1020,ISL[1]+20+r()*500,8+r()*16,col,0);}
function path(pts,col,w=52){x.lineWidth=w;x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.lineCap='butt';}

function dino(){
  x.fillStyle='#ffe6c0';x.fillRect(0,0,W,H);
  clouds(3,'#fff6e8');
  C(940,78,38,'#ffd84a');C(940,78,38,'rgba(0,0,0,0)',3);
  island(...ISL,'#e8d48a','#c4a056');
  groundDots(8,'#dcc07a',24);
  path([[70,560],[280,420],[520,500],[820,300],[1100,420]],'#d4b479',56);
  const hx=520,hy=430,av=[[hx,hy,115]];
  place(dn.volcano,200,300,1,0,90,av);
  place(dn.longneck,920,280,1,0,70,av);
  place(dn.triceratops,880,520,1,0,48,av);
  place(dn.triceratops,280,520,.9,0,44,av);
  scatter(seed(11),[
    [dn.littledino,1,5,22,.25],
    [dn.explorer,1,5,18,.2],
    [dn.palm,1,8,22,.05],
    [dn.egg,1,8,14,.3],
    [dn.fossil,1,10,13,.4]
  ],av,BOX);
  hole(hx,hy,76,'#7a4a20','#ffb13b');
  at(hx+16,hy-28,.9,dn.explorer,.55);
  T('YIPPEE!',hx+46,hy-118,26,'#ffd84a');
  hud(48,.52,'Level 21 · Dinosaur Land','#ffb13b');
  ladder([[dn.fossil,1.2,'fossil'],[dn.egg,1.15,'egg'],[dn.palm,.85,'palm'],[dn.explorer,1,'explorer'],[dn.littledino,.75,'little dino'],[dn.triceratops,.5,'triceratops'],[dn.longneck,.38,'long-neck'],[dn.volcano,.28,'volcano']],'SIZE LADDER  →  hole grows to swallow the volcano');
}

function sweet(){
  x.fillStyle='#e8d8ff';x.fillRect(0,0,W,H);
  clouds(6,'#fff');
  island(...ISL,'#ffd0e0','#e890b0');
  groundDots(4,'#ffb7d5',30);
  path([[70,400],[400,280],[700,520],[1100,340]],'#ffe6b0',56);
  const hx=640,hy=400,av=[[hx,hy,115]];
  place(sw.ginger,220,330,1,0,95,av);
  place(sw.van,940,280,1,0,50,av);
  place(sw.van,900,530,1.05,0,52,av);
  scatter(seed(19),[
    [sw.ice,1,5,22,.2],
    [sw.shopkeeper,1,6,18,.2],
    [sw.lolly,1,8,16,.25],
    [sw.cupcake,1,8,16,.2],
    [sw.sweet,1,10,14,.4]
  ],av,BOX);
  hole(hx,hy,74,'#c2357e','#fff');
  at(hx-18,hy-24,.9,sw.shopkeeper,.7);
  T('YIPPEE!',hx+36,hy-118,26,'#ff9bd2');
  hud(61,.58,'Level 22 · Sweet Shop','#ff9bd2');
  ladder([[sw.sweet,1.15,'sweet'],[sw.cupcake,.85,'cupcake'],[sw.lolly,.85,'lollipop'],[sw.shopkeeper,1,'shopkeeper'],[sw.ice,.8,'ice cream'],[sw.van,.5,'ice-cream van'],[sw.ginger,.26,'gingerbread house']],'SIZE LADDER  →  hole grows to swallow the gingerbread house');
}

function jungle(){
  x.fillStyle='#7ec8e8';x.fillRect(0,0,W,H);
  clouds(9,'#e8f8ff');
  island(...ISL,'#5cb86a','#3a8a48');
  groundDots(7,'#4aa85a',26);
  path([[70,500],[320,340],[600,480],[900,300],[1100,460]],'#c4a056',56);
  const hx=500,hy=420,av=[[hx,hy,115]];
  place(jg.elephant,220,500,1,0,70,av);
  place(jg.giraffe,980,280,1,0,60,av);
  place(jg.treehouse,200,260,.95,0,70,av);
  place(jg.treehouse,900,520,.85,0,62,av);
  place(jg.jeep,780,300,1,0,40,av);
  scatter(seed(23),[
    [jg.jeep,.95,2,36,0],
    [jg.explorer,1,5,18,.2],
    [jg.monkey,1,7,20,.3],
    [jg.parrot,1,8,16,.35]
  ],av,BOX);
  hole(hx,hy,76,'#1d5a30','#7ee07a');
  at(hx+14,hy-26,.9,jg.explorer,.5);
  T('YIPPEE!',hx+44,hy-118,26,'#ffd84a');
  hud(54,.55,'Level 23 · Jungle','#7ee07a');
  ladder([[jg.parrot,1,'parrot'],[jg.monkey,.85,'monkey'],[jg.explorer,1,'explorer'],[jg.jeep,.6,'jeep'],[jg.treehouse,.38,'tree house'],[jg.giraffe,.4,'giraffe'],[jg.elephant,.38,'elephant']],'SIZE LADDER  →  hole grows to swallow the elephant');
}

function north(){
  x.fillStyle='#d0e4f8';x.fillRect(0,0,W,H);
  // gentle aurora
  x.lineCap='round';
  [['#a8f0c8',18],['#f0c8e8',12]].forEach((c,k)=>{x.lineWidth=c[1];x.strokeStyle=c[0];x.globalAlpha=.45;x.beginPath();x.moveTo(80,90+k*16);x.bezierCurveTo(300,20,500,140,720,40);x.bezierCurveTo(900,0,1050,80,1160,50);x.stroke();});
  x.globalAlpha=1;x.lineCap='butt';
  clouds(12,'#fff');
  island(...ISL,'#f4f8ff','#c0d4e8');
  const r=seed(5);for(let i=0;i<16;i++)E(80+r()*1000,150+r()*480,28+r()*30,12+r()*10,'#fff',0);
  path([[70,480],[340,300],[620,500],[980,320]],'#d8e8f8',56);
  const hx=620,hy=400,av=[[hx,hy,115]];
  place(np.workshop,230,330,1,0,100,av);
  place(np.igloo,960,280,1,0,50,av);
  place(np.igloo,900,530,1,0,50,av);
  place(np.polarbear,200,530,1,0,42,av);
  scatter(seed(29),[
    [np.polarbear,1,2,40,.15],
    [np.sledge,1,4,28,.1],
    [np.snowman,1,5,22,.15],
    [np.elf,1,6,18,.2],
    [np.penguin,1,8,18,.25],
    [np.present,1,8,14,.3]
  ],av,BOX);
  hole(hx,hy,76,'#3a6a9a','#bfe8ff');
  at(hx-16,hy-24,.95,np.elf,.65);
  T('YIPPEE!',hx+40,hy-118,26,'#ffd84a');
  hud(57,.56,'Level 24 · North Pole','#bfe8ff');
  ladder([[np.present,1.15,'present'],[np.penguin,.9,'penguin'],[np.elf,1,'elf'],[np.snowman,.8,'snowman'],[np.sledge,.7,'sledge'],[np.polarbear,.55,'polar bear'],[np.igloo,.4,'igloo'],[np.workshop,.26,'workshop']],"SIZE LADDER  →  hole grows to swallow Santa's workshop");
}

function farm(){
  x.fillStyle='#bfe3ff';x.fillRect(0,0,W,H);
  C(980,78,36,'#ffd84a');C(980,78,36,'rgba(0,0,0,0)',3);
  clouds(2,'#fff');
  island(...ISL,'#8fd47f','#6fae6a');
  // patchwork fields
  x.save();x.beginPath();x.roundRect(ISL[0],ISL[1],ISL[2],ISL[3],46);x.clip();
  R(700,140,400,250,'#e8d46a',0,0);
  R(80,400,360,230,'#e8d46a',0,0);
  x.restore();
  groundDots(14,'#7ec86e',18);
  path([[70,360],[400,500],[700,300],[1100,480]],'#c4a056',56);
  const hx=540,hy=420,av=[[hx,hy,115]];
  place(fm.barn,220,300,1,0,100,av);
  place(fm.tractor,920,280,1,0,48,av);
  place(fm.tractor,880,530,1,0,48,av);
  place(fm.hay,980,420,1,0,32,av);
  scatter(seed(17),[
    [fm.hay,1,4,30,.1],
    [fm.cow,1,5,32,.15],
    [fm.farmer,1,5,18,.2],
    [fm.sheep,1,6,22,.2],
    [fm.pig,1,6,20,.25],
    [fm.chicken,1,8,16,.3]
  ],av,BOX);
  hole(hx,hy,76,'#7a4a2a','#ffd84a');
  at(hx+14,hy-26,.9,fm.farmer,.55);
  T('YIPPEE!',hx+44,hy-118,26,'#ffd84a');
  hud(63,.6,'Level 25 · Farmyard','#ffd84a');
  ladder([[fm.chicken,1,'chicken'],[fm.pig,.85,'pig'],[fm.sheep,.8,'sheep'],[fm.farmer,1,'farmer'],[fm.cow,.65,'cow'],[fm.hay,.7,'haystack'],[fm.tractor,.55,'tractor'],[fm.barn,.26,'barn']],'SIZE LADDER  →  hole grows to swallow the barn');
}

function fair(){
  x.fillStyle='#d8c8f0';x.fillRect(0,0,W,H);
  const r=seed(8);for(let i=0;i<24;i++){x.fillStyle=r()<.4?'#ffd84a':'#fff';const s=2+r()*3;x.fillRect(r()*W,r()*110,s,s);}
  island(...ISL,'#f0d4a8','#d4a868');
  groundDots(11,'#e8c48a',20);
  path([[70,440],[380,300],[700,520],[1100,360]],'#e8c896',56);
  // bunting along the top of the island
  const flags=[[80,140],[200,120],[320,145],[440,125],[560,148],[680,122],[800,146],[920,124],[1040,142],[1110,150]];
  x.lineWidth=3;x.strokeStyle=O;x.beginPath();flags.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
  const fcols=['#ff6b6b','#ffd84a','#4a90e2','#7ee07a','#ff9bd2'];
  flags.slice(0,-1).forEach((p,i)=>{const q=flags[i+1],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2+14;P([p,[mx,my],q],fcols[i%fcols.length],2);});
  const hx=500,hy=430,av=[[hx,hy,115]];
  place(fg.wheel,250,300,1,0,95,av);
  place(fg.helter,980,280,1,0,55,av);
  place(fg.carousel,900,530,1,0,52,av);
  place(fg.stall,200,530,1,0,36,av);
  scatter(seed(13),[
    [fg.stall,1,3,32,0],
    [fg.dodgem,1,5,26,.15],
    [fg.visitor,1,7,18,.2],
    [fg.candyfloss,1,6,16,.25],
    [fg.balloon,1,10,14,.35]
  ],av,BOX);
  hole(hx,hy,76,'#8a2070','#ffd84a');
  at(hx-16,hy-24,.9,fg.visitor,.7);
  T('YIPPEE!',hx+40,hy-118,26,'#ffd84a');
  hud(70,.58,'Level 26 · Fairground','#ffd84a');
  ladder([[fg.balloon,1,'balloon'],[fg.candyfloss,.75,'candyfloss'],[fg.visitor,1,'visitor'],[fg.dodgem,.7,'dodgem'],[fg.stall,.65,'stall'],[fg.carousel,.4,'carousel'],[fg.helter,.38,'helter-skelter'],[fg.wheel,.26,'Ferris wheel']],'SIZE LADDER  →  hole grows to swallow the Ferris wheel');
}

function stop(a,b,n,state){
  // state: 'done' | 'now' | 'lock'
  if(state==='done'){C(a,b,18,'#ffd84a',3);T(String(n),a,b+1,15,O,'center',null);}
  else if(state==='now'){C(a,b,18,'#fff',3);T(String(n),a,b+1,15,O,'center',null);}
  else{C(a,b,18,'#e6e8f2',3);lock(a,b,.7);}
}


function dash(pts){
  x.setLineDash([8,7]);x.lineWidth=5;x.strokeStyle='#fff';x.lineJoin='round';x.lineCap='round';
  x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
  x.setLineDash([]);x.lineCap='butt';
}

function worldmap(){
  x.fillStyle='#8fd0f0';x.fillRect(0,0,W,H);
  const mx=18,gap=14,topY=16,topH=368,rowGap=40,botY=topY+topH+rowGap,botH=308;
  const tw=(W-2*mx-3*gap)/4;
  const bw=(W-2*mx-5*gap)/6;
  const tops=[
    [mx+0*(tw+gap), topY, tw, topH, '#9fe08f','#6fae6a','Town'],
    [mx+1*(tw+gap), topY, tw, topH, '#2a2f6b','#151a40','Space'],
    [mx+2*(tw+gap), topY, tw, topH, '#d9c8ff','#a78bfa','Magical'],
    [mx+3*(tw+gap), topY, tw, topH, '#1f6fb0','#124a7a','Undersea'],
  ];
  const bots=[
    [mx+0*(bw+gap), botY, bw, botH, '#e6c86e','#c4a040','Dinosaur Land'],
    [mx+1*(bw+gap), botY, bw, botH, '#ffb7d5','#e878a8','Sweet Shop'],
    [mx+2*(bw+gap), botY, bw, botH, '#5cb86a','#3a8a48','Jungle'],
    [mx+3*(bw+gap), botY, bw, botH, '#e8f2ff','#a8c8e0','North Pole'],
    [mx+4*(bw+gap), botY, bw, botH, '#c8e878','#8ab048','Farmyard'],
    [mx+5*(bw+gap), botY, bw, botH, '#ffc878','#e09840','Fairground'],
  ];
  tops.forEach(z=>island(z[0],z[1],z[2],z[3]-14,z[4],z[5]));
  bots.forEach(z=>island(z[0],z[1],z[2],z[3]-14,z[4],z[5]));

  // decorations, kept clear of the path
  R(tops[0][0]+22, tops[0][1]+44, 34, 30, '#ff9bd2', 3, 3);
  P([[tops[0][0]+18, tops[0][1]+46],[tops[0][0]+39, tops[0][1]+26],[tops[0][0]+60, tops[0][1]+46]],'#ff6b6b');
  C(tops[0][0]+tw-28, tops[0][1]+52, 14, '#3fbf5a');
  at(tops[1][0]+48, tops[1][1]+58, .28, old.station);
  C(tops[1][0]+tw-40, tops[1][1]+58, 16, '#ff9bd2');
  const rr=seed(2);for(let i=0;i<30;i++){x.fillStyle='#ffd84a';x.fillRect(tops[1][0]+16+rr()*(tw-32),tops[1][1]+16+rr()*(topH-60),2,2);}
  at(tops[2][0]+tw-48, tops[2][1]+70, .18, old.castle);
  at(tops[2][0]+48, tops[2][1]+58, .32, old.rainbow);
  at(tops[3][0]+tw-44, tops[3][1]+70, .18, old.whale);
  at(tops[3][0]+36, tops[3][1]+topH-48, .55, old.coral);

  at(bots[0][0]+bw*.68, bots[0][1]+118, .55, dn.littledino);
  at(bots[1][0]+bw/2, bots[1][1]+108, .7, sw.cupcake);
  at(bots[2][0]+bw/2, bots[2][1]+112, .38, jg.elephant);
  at(bots[3][0]+bw/2, bots[3][1]+110, .7, np.penguin);
  at(bots[4][0]+bw/2, bots[4][1]+112, .28, fm.barn);
  at(bots[5][0]+bw/2, bots[5][1]+108, .32, fg.wheel);

  // 5 stops: enter on the left, exit on the right, so links between worlds stay short
  function five(z, nums){
    const [a,b,w,h]=z;
    const pts=[
      [a+w*.20, b+h*.74],
      [a+w*.38, b+h*.44],
      [a+w*.55, b+h*.72],
      [a+w*.72, b+h*.42],
      [a+w*.86, b+h*.64],
    ];
    dash(pts);
    pts.forEach((p,i)=>stop(p[0],p[1],nums[i],'done'));
    return pts;
  }
  const p1=five(tops[0],[1,2,3,4,5]);
  const p2=five(tops[1],[6,7,8,9,10]);
  const p3=five(tops[2],[11,12,13,14,15]);
  const p4=five(tops[3],[16,17,18,19,20]);

  // short hops across the narrow gap between neighbouring top panels
  dash([p1[4],p2[0]]);
  dash([p2[4],p3[0]]);
  dash([p3[4],p4[0]]);

  const bstops=bots.map(z=>[z[0]+z[2]/2, z[1]+z[3]*0.68]);

  // 20 drops into the row gap, then travels left to Dinosaur Land, then along the new worlds
  const gapY=topY+topH+rowGap/2;
  const inX=bots[0][0]+24;
  dash([p4[4], [p4[4][0], gapY], [inX, gapY], [inX, bstops[0][1]], bstops[0]]);
  dash(bstops);

  bstops.forEach((p,i)=>{
    if(i===0) stop(p[0],p[1],21,'now');
    else{
      C(p[0],p[1],18,'#e6e8f2',3);
      T(String(21+i),p[0],p[1]+1,14,O,'center',null);
      lock(p[0]+16,p[1]-16,.55);
    }
  });

  hole(bstops[0][0], bstops[0][1], 11, '#7a4a20', '#ffb13b');
  T('Molly', bstops[0][0], bstops[0][1]-32, 13, '#7a4a20');

  tops.forEach(z=>T(z[6], z[0]+z[2]/2, z[1]+22, 20));
  bots.forEach(z=>{
    const dark=z[6]==='North Pole'||z[6]==='Sweet Shop'||z[6]==='Dinosaur Land';
    T(z[6], z[0]+z[2]/2, z[1]+24, 15, dark?O:'#fff');
    T('1 level', z[0]+z[2]/2, z[1]+z[3]-28, 12, O, 'center', null);
  });

  T("Molly's 10 worlds  ·  26 stops", W/2, H-28, 20);
}

function globe(){
  x.fillStyle='#2a2f6b';x.fillRect(0,0,W,H);
  const r=seed(8);for(let i=0;i<110;i++){x.fillStyle='#cfd3ff';x.fillRect(r()*W,r()*H,2,2);}
  const cx=W/2,cy=400,Rgl=180;
  const worlds=[
    ['Town','#9fe08f',1,()=>{R(-16,-10,32,26,'#ff9bd2',3,3);P([[-20,-8],[0,-26],[20,-8]],'#ff6b6b');}],
    ['Space','#3a3f8b',1,()=>at(0,4,.85,old.rocket)],
    ['Magical','#d9c8ff',1,()=>at(0,8,.42,old.rainbow)],
    ['Undersea','#1f6fb0',1,()=>at(0,4,.4,old.whale)],
    ['Dinosaur Land','#e6c86e',0,()=>at(0,4,.7,dn.littledino)],
    ['Sweet Shop','#ffb7d5',0,()=>at(0,6,.8,sw.cupcake)],
    ['Jungle','#5cb86a',0,()=>at(0,8,.42,jg.elephant)],
    ['North Pole','#e8f2ff',0,()=>at(0,4,.8,np.penguin)],
    ['Farmyard','#c8e878',0,()=>at(0,8,.28,fm.barn)],
    ['Fairground','#ffc878',0,()=>at(0,6,.3,fg.wheel)],
  ];
  const muted=['#9fe08f','#3a3f8b','#c8b8ee','#4a7aaa','#b8a86a','#c898b0','#5a8a62','#b0c0d0','#8aaa68','#c8a068'];
  x.save();x.beginPath();x.arc(cx,cy,Rgl,0,TAU);x.clip();
  x.fillStyle='#4a90e2';x.fillRect(0,0,W,H);
  worlds.forEach((w,i)=>{
    x.beginPath();x.moveTo(cx,cy);
    x.arc(cx,cy,Rgl,i*TAU/10-Math.PI/2,(i+1)*TAU/10-Math.PI/2);
    x.closePath();x.fillStyle=w[2]?w[1]:muted[i];x.fill();
    if(!w[2]){x.fillStyle='rgba(40,40,70,.28)';x.fill();}
    x.lineWidth=3;x.strokeStyle=O;x.stroke();
  });
  x.lineWidth=3;x.strokeStyle='rgba(43,35,64,.35)';
  for(const k of[.4,.75]){x.beginPath();x.ellipse(cx,cy,Rgl*k,Rgl,0,0,TAU);x.stroke();}
  x.restore();
  C(cx,cy,Rgl,'rgba(0,0,0,0)',5);
  x.beginPath();x.arc(cx,cy,Rgl+10,-.35*Math.PI,-.65*Math.PI,true);x.lineWidth=5;x.strokeStyle='#fff';x.stroke();

  worlds.forEach((w,i)=>{
    const ang=-Math.PI/2+(i+.5)*TAU/10;
    const d=Rgl+88;
    const bx=cx+Math.cos(ang)*d, by=cy+Math.sin(ang)*d;
    C(bx,by,36,w[2]?'#fff':'#b8b4c8',4);
    x.globalAlpha=w[2]?1:.5;
    at(bx,by,1,w[3]);
    x.globalAlpha=1;
    T(w[0],bx,by+54,12,w[2]?'#ffd84a':'#cfd3e6','center', w[2]?O:'#2b2340');
    if(w[2]){
      C(bx+26,by-26,14,'#4fd06a',3);
      x.lineWidth=3.5;x.strokeStyle='#fff';x.beginPath();x.moveTo(bx+20,by-26);x.lineTo(bx+25,by-21);x.lineTo(bx+33,by-32);x.stroke();
    }else{
      lock(bx+24,by-24,.55);
    }
  });

  T('World complete!',cx,52,36,'#ffd84a');
  for(let i=0;i<10;i++){
    const sx=cx-9*28/2+i*28;
    ST(sx, H-62, 11, i<4?'#ffd84a':'#5a5480', 3);
  }
  T('4 of 10 worlds  ·  the globe now shows every new land',cx,H-30,16,'#cfd3ff','center',null);
}
