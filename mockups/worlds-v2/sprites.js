// ---- reused old-world decorations (same constructions as existing mockups) ----
const old={
star:()=>ST(0,0,10,'#ffd84a'),
rocket:()=>{P([[-12,14],[-20,24],[-8,22]],'#ff6b6b');P([[12,14],[20,24],[8,22]],'#ff6b6b');E(0,0,12,26,'#f4f4fa');P([[-9,-16],[0,-30],[9,-16]],'#ff6b6b');C(0,-4,5,'#4ac0e0',2.5);P([[-6,24],[0,34],[6,24]],'#ffb13b',2);},
station:()=>{R(-74,-34,40,68,'#4a7be0',4,3);R(34,-34,40,68,'#4a7be0',4,3);for(let i=-26;i<34;i+=14){R(-74,i,40,2,O,0,0);R(34,i,40,2,O,0,0);}R(-34,-4,68,8,'#cfd3e6',2,3);R(-18,-22,36,44,'#e6e8f2',8,3);C(0,-6,6,'#4ac0e0',2.5);C(0,10,5,'#ffd84a',2.5);},
planet:()=>{x.save();x.beginPath();x.ellipse(0,4,62,16,-.25,0,TAU);x.lineWidth=11;x.strokeStyle=O;x.stroke();x.lineWidth=6;x.strokeStyle='#ffd84a';x.stroke();x.restore();C(0,0,40,'#ff9bd2');C(-12,-10,8,'#ffb8e0',0);C(14,12,6,'#ffb8e0',0);x.save();x.beginPath();x.ellipse(0,4,62,16,-.25,0,Math.PI);x.lineWidth=11;x.strokeStyle=O;x.stroke();x.lineWidth=6;x.strokeStyle='#ffd84a';x.stroke();x.restore();},
castle:()=>{R(-80,-30,160,80,'#e8e2fa',3,3);for(const sx of[-80,48]){R(sx,-60,32,110,'#d9d2f2',3,3);P([[sx-6,-58],[sx+16,-96],[sx+38,-58]],'#ff9bd2');}R(-22,-74,44,60,'#d9d2f2',3,3);P([[-28,-72],[0,-112],[28,-72]],'#a78bfa');for(let i=-60;i<60;i+=20)R(i,-38,12,10,'#e8e2fa',1,2.5);R(-16,14,32,36,'#7a4a2a',16,3);C(0,-46,7,'#ffd84a',2.5);},
rainbow:()=>{const cs=['#ff6b6b','#ffb13b','#ffd84a','#7ee07a','#4a90e2','#a78bfa'];x.lineWidth=7;cs.forEach((c,i)=>{x.beginPath();x.arc(0,16,46-i*6,Math.PI,0);x.strokeStyle=c;x.stroke();});x.lineWidth=3;x.strokeStyle=O;x.beginPath();x.arc(0,16,50,Math.PI,0);x.stroke();x.beginPath();x.arc(0,16,13,Math.PI,0);x.stroke();C(-48,18,10,'#fff');C(48,18,10,'#fff');},
unicorn:()=>{E(0,4,20,12,'#fff');R(-14,12,5,10,'#fff',2,2.5);R(9,12,5,10,'#fff',2,2.5);E(18,-8,9,8,'#fff');P([[18,-15],[22,-28],[24,-14]],'#ffd84a',2);P([[6,-8],[12,-12],[10,0]],'#ff9bd2',2);P([[-20,0],[-30,-6],[-26,8]],'#a78bfa',2);C(21,-8,1.6,O,0);},
whale:()=>{P([[-60,0],[-86,-18],[-80,0],[-86,18]],'#5a8fe0');E(0,0,64,34,'#5a8fe0');E(6,12,48,18,'#cfe6ff',0);C(36,-8,3.5,O,0);x.beginPath();x.arc(40,6,8,.2,1.3);x.lineWidth=3;x.strokeStyle=O;x.stroke();C(46,4,4,'#ffb8d0',0);for(const[a,b,r]of[[22,-44,5],[30,-58,7],[18,-66,4]])C(a,b,r,'#e6f6ff',2);},
coral:()=>{x.lineCap='round';for(const[w,c]of[[13,O],[8,'#ff7aa8']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(0,22);x.lineTo(0,-6);x.moveTo(0,10);x.lineTo(-14,-14);x.moveTo(0,4);x.lineTo(16,-18);x.moveTo(0,-6);x.lineTo(-2,-24);x.stroke();}x.lineCap='butt';},
sub:()=>{R(-4,-24,14,14,'#ffd84a',3,3);E(0,0,34,15,'#ffd84a');for(let i=-16;i<=16;i+=16)C(i,0,5,'#bfe8ff',2.5);P([[-34,-2],[-44,-10],[-44,8]],'#ffb13b');},
house:()=>{R(-20,-8,40,32,'#ff9bd2',3,3);P([[-24,-6],[0,-28],[24,-6]],'#ff6b6b');},
tree:()=>{R(-4,0,8,14,'#8a5a32',2,2);C(0,-4,16,'#3fbf5a');},
shop:()=>{R(-23,-8,46,36,'#4a90e2',3,3);P([[-27,-6],[0,-28],[27,-6]],'#3a6fc0');R(-8,8,16,20,'#7a4a2a',4,2.5);},
};

function person(body,hat){return()=>{C(0,8,9,body);C(0,-6,7.5,'#ffd2a8');face(0,-5.5,.85);if(hat)hat();};}

// ---- Dinosaur Land ----
const dn={
fossil:()=>{C(0,0,12,'#c4a882');x.lineWidth=2.4;x.strokeStyle=O;x.lineCap='round';x.beginPath();for(let i=0;i<=28;i++){const t=i/28*Math.PI*2.4,rad=10-i*.28,px=Math.cos(t)*rad,py=Math.sin(t)*rad;i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();},
egg:()=>{E(0,0,10,13,'#f4ecd8');C(-3,-3,2.2,'#e0d0a8',0);C(4,3,2.6,'#e0d0a8',0);C(2,-6,1.8,'#e0d0a8',0);},
palm:()=>{R(-3,4,6,22,'#8a5a32',2,2.5);[[0,-.05],[-.7,-.15],[-1.2,.15],[.7,-.15],[1.2,.15]].forEach(([ang,oy])=>{x.save();x.translate(0,2);x.rotate(ang);E(0,-14+oy*10,5.5,14,'#3fbf5a');x.restore();});},
explorer:person('#e8a54a',()=>{E(0,-13,10,3.5,'#e8d48a',2.5);R(-7,-18,14,7,'#e8d48a',3,2.5);R(-11,-14,22,3,'#e8d48a',1,2);}),
littledino:()=>{P([[10,2],[26,-2],[12,10]],'#7ecf6a');E(0,6,14,11,'#7ecf6a');C(6,-8,10,'#7ecf6a');face(6,-8,.95);C(-4,6,3,'#5bb054',0);C(5,10,2.6,'#5bb054',0);R(-8,14,6,10,'#7ecf6a',2,2.5);R(4,14,6,10,'#7ecf6a',2,2.5);R(8,-2,8,4,'#7ecf6a',2,2);},
triceratops:()=>{R(-16,12,8,12,'#8fd46a',3,2.5);R(6,12,8,12,'#8fd46a',3,2.5);E(0,4,24,15,'#8fd46a');P([[18,4],[38,0],[20,12]],'#8fd46a');E(-20,-8,11,13,'#7ecf6a');E(-20,-8,7,9,'#c8f0a8',2);E(-28,0,13,9,'#8fd46a');C(-28,-13,4,'#f4ecd8');C(-38,-5,3.4,'#f4ecd8');C(-36,3,2.8,'#f4ecd8');E(-40,3,5,3.5,'#e8d48a',2);C(-32,-2,2,O,0);x.beginPath();x.arc(-34,3,4,.15,1.1);x.lineWidth=2;x.strokeStyle=O;x.stroke();},
longneck:()=>{R(-16,22,8,16,'#6ec8a0',3,2.5);R(8,22,8,16,'#6ec8a0',3,2.5);E(0,14,26,15,'#6ec8a0');P([[20,14],[46,6],[22,22]],'#6ec8a0');x.lineCap='round';x.lineWidth=16;x.strokeStyle=O;x.beginPath();x.moveTo(-8,6);x.quadraticCurveTo(-28,-16,-14,-44);x.stroke();x.lineWidth=11;x.strokeStyle='#6ec8a0';x.beginPath();x.moveTo(-8,6);x.quadraticCurveTo(-28,-16,-14,-44);x.stroke();E(-10,-48,11,7,'#6ec8a0');C(-14,-50,2,O,0);x.beginPath();x.arc(-14,-46,3.6,.2,1.15);x.lineWidth=2;x.strokeStyle=O;x.stroke();},
volcano:()=>{P([[-72,52],[-22,-28],[22,-28],[72,52]],'#c4785a');E(0,-26,24,11,'#8a4a38');E(0,-30,12,6,'#ffb13b',2);C(-8,-52,11,'#fff');C(8,-60,15,'#fff');C(18,-50,9,'#fff');C(-16,-46,8,'#fff');},
};

// ---- Sweet Shop Land ----
const sw={
sweet:()=>{P([[-15,-5],[-20,-9],[-20,9],[-15,5]],'#ff6b6b');P([[15,-5],[20,-9],[20,9],[15,5]],'#ff6b6b');E(0,0,14,9,'#ffd84a');R(-7,-2,14,4,'#fff',1,0);},
cupcake:()=>{P([[-14,2],[-18,18],[18,18],[14,2]],'#ff9bd2');x.lineWidth=2;x.strokeStyle=O;for(const i of[-8,0,8]){x.beginPath();x.moveTo(i,4);x.lineTo(i*1.15,18);x.stroke();}E(0,0,16,9,'#fff');C(0,-8,10,'#fff');C(-6,-6,8,'#fff',0);C(0,-15,5,'#ff6b6b');},
lolly:()=>{R(-2,6,4,20,'#f4ecd8',1,2.5);C(0,-8,14,'#ff6b6b');x.beginPath();x.arc(0,-8,14,-Math.PI/2,Math.PI/2);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(0,-8,14,0,TAU);x.lineWidth=3;x.strokeStyle=O;x.stroke();C(0,-8,4,'#ffd84a',2);},
shopkeeper:person('#ff9bd2',()=>{R(-7,-22,14,12,'#fff',4,2.5);R(-5,-16,10,6,'#fff',2,0);}),
ice:()=>{P([[-10,2],[0,24],[10,2]],'#e8c896');x.lineWidth=1.8;x.strokeStyle='#c4a056';x.beginPath();x.moveTo(-5,8);x.lineTo(0,22);x.moveTo(5,8);x.lineTo(0,22);x.stroke();C(0,-6,12,'#ff9bd2');C(3,-14,8,'#fff');},
van:()=>{R(-36,-8,72,28,'#fff',6,3);R(-36,-8,24,28,'#4ac0e0',6,3);R(-6,-2,22,14,'#bfe8ff',3,2.5);C(-20,22,8,O);C(-20,22,4,'#e6e8f2',2);C(20,22,8,O);C(20,22,4,'#e6e8f2',2);C(10,-18,8,'#ff9bd2');P([[4,-12],[10,0],[16,-12]],'#e8c896',2);C(32,2,3,'#ffd84a',2);},
ginger:()=>{R(-50,-8,100,68,'#b07a4a',4,3);P([[-62,-6],[0,-68],[62,-6]],'#7a4a2a');x.lineCap='round';x.lineWidth=7;x.strokeStyle='#fff';x.beginPath();x.moveTo(-56,-10);x.lineTo(0,-62);x.lineTo(56,-10);x.stroke();R(24,-72,14,26,'#c98d58',3,3);R(-12,28,24,32,'#7a4a2a',12,3);C(-28,14,10,'#ffd84a',2.5);C(28,14,10,'#ffd84a',2.5);C(-24,-34,6,'#ff6b6b',2);C(0,-50,6,'#4ac0e0',2);C(24,-34,6,'#7ee07a',2);C(0,-16,6,'#ff9bd2',2);},
};

// ---- Jungle ----
const jg={
parrot:()=>{E(0,6,10,14,'#ff6b6b');E(-8,2,8,6,'#4a90e2');C(0,-10,8,'#ff6b6b');P([[4,-10],[16,-8],[4,-5]],'#ffd84a',2);C(-2,-12,2,O,0);P([[-2,-16],[0,-26],[5,-16]],'#ff6b6b',2);},
monkey:()=>{C(-11,-8,6,'#8a5a32');C(11,-8,6,'#8a5a32');C(0,-6,11,'#8a5a32');E(0,-4,7,6,'#e8c8a0',0);face(0,-4,.9);E(0,12,12,10,'#8a5a32');x.lineCap='round';x.lineWidth=5;x.strokeStyle=O;x.beginPath();x.moveTo(10,16);x.quadraticCurveTo(28,8,22,-4);x.stroke();x.lineWidth=3;x.strokeStyle='#8a5a32';x.beginPath();x.moveTo(10,16);x.quadraticCurveTo(28,8,22,-4);x.stroke();},
explorer:dn.explorer,
jeep:()=>{R(-28,-4,56,22,'#4cbf6a',5,3);R(-8,-16,28,16,'#bfe8ff',4,3);C(-16,20,8,O);C(-16,20,4,'#e6e8f2',2);C(16,20,8,O);C(16,20,4,'#e6e8f2',2);C(-32,4,7,'#2b2340',2);C(26,4,3,'#ffd84a',2);},
treehouse:()=>{R(-8,8,16,46,'#8a5a32',3,3);C(0,-16,36,'#3fbf5a');C(-22,-4,20,'#3fbf5a');C(22,-4,20,'#3fbf5a');R(-16,-24,32,22,'#c98d58',4,3);R(-6,-16,8,10,'#7a4a2a',2,2);P([[-18,-22],[0,-38],[18,-22]],'#e9584e');C(8,-16,5,'#bfe8ff',2);},
giraffe:()=>{R(-8,22,7,22,'#ffd84a',2,2.5);R(6,22,7,22,'#ffd84a',2,2.5);E(4,14,18,12,'#ffd84a');C(0,12,3,'#c98d58',0);C(10,18,2.6,'#c98d58',0);C(8,8,2,'#c98d58',0);R(-2,-20,10,36,'#ffd84a',5,3);C(3,-8,2.4,'#c98d58',0);C(4,-18,2,'#c98d58',0);E(6,-28,12,8,'#ffd84a');C(14,-30,2,O,0);R(-2,-40,3.2,10,'#ffd84a',2,2);R(6,-40,3.2,10,'#ffd84a',2,2);C(-0.4,-42,3,'#c98d58',2);C(7.6,-42,3,'#c98d58',2);x.beginPath();x.arc(10,-26,4,.2,1);x.lineWidth=2;x.strokeStyle=O;x.stroke();},
elephant:()=>{R(-22,18,12,20,'#c5c0d4',3,2.5);R(8,18,12,20,'#c5c0d4',3,2.5);E(0,6,32,22,'#c5c0d4');E(-6,-8,16,18,'#c5c0d4');E(-6,-8,10,12,'#e6e0ee',2);C(-28,0,16,'#c5c0d4');x.lineCap='round';x.lineWidth=14;x.strokeStyle=O;x.beginPath();x.moveTo(-40,0);x.quadraticCurveTo(-58,10,-46,-16);x.stroke();x.lineWidth=9;x.strokeStyle='#c5c0d4';x.beginPath();x.moveTo(-40,0);x.quadraticCurveTo(-58,10,-46,-16);x.stroke();C(-30,-4,2.4,O,0);x.beginPath();x.arc(-28,4,5,.2,1.2);x.lineWidth=2.5;x.strokeStyle=O;x.stroke();},
};

// ---- Snowy North Pole ----
const np={
present:()=>{R(-10,-8,20,20,'#4a90e2',3,3);R(-2,-8,4,20,'#ffd84a',0,0);R(-10,0,20,4,'#ffd84a',0,0);R(-4,-14,8,8,'#ffd84a',2,2);},
penguin:()=>{E(0,4,12,16,'#2b2340');E(0,6,8,11,'#fff',0);C(0,-10,9,'#2b2340');E(0,-8,6,6,'#fff',0);face(0,-8,.7);P([[-3,-6],[0,-1],[3,-6]],'#ffb13b',2);E(-6,20,5,3,'#ffb13b',2);E(6,20,5,3,'#ffb13b',2);E(-14,4,4,8,'#2b2340',2);E(14,4,4,8,'#2b2340',2);},
elf:()=>{P([[-8,-12],[0,-28],[8,-12]],'#3d9e5a');C(0,-28,3.2,'#ff6b6b',2);C(0,-8,8,'#ffd2a8');face(0,-7,.85);R(-9,2,18,16,'#3d9e5a',5,3);R(-9,10,18,4,'#ffd84a',1,2);R(-9,16,7,8,'#e9584e',2,2.5);R(2,16,7,8,'#e9584e',2,2.5);},
snowman:()=>{C(0,14,14,'#fff');C(0,-4,10,'#fff');C(0,-16,8,'#fff');face(0,-16,.7);P([[0,-14],[14,-16],[0,-11]],'#ffb13b',2);C(0,0,2,O,0);C(0,8,2,O,0);R(-8,-28,16,8,O,2,0);R(-12,-22,24,4,O,2,0);},
sledge:()=>{x.lineCap='round';x.lineWidth=4;x.strokeStyle=O;x.beginPath();x.moveTo(-22,10);x.lineTo(20,10);x.quadraticCurveTo(28,6,24,0);x.stroke();R(-18,-4,36,10,'#e9584e',3,3);R(-8,-16,16,14,'#4a90e2',3,2.5);R(-2,-16,4,14,'#ffd84a',0,0);},
polarbear:()=>{R(-12,18,10,12,'#fff',3,3);R(8,18,10,12,'#fff',3,3);E(4,8,22,16,'#fff');C(-20,-2,14,'#fff');C(-28,-14,5.5,'#fff');C(-12,-14,5.5,'#fff');C(-28,-14,2.6,'#ffd2a8',0);C(-12,-14,2.6,'#ffd2a8',0);E(-32,0,8,6,'#fff');C(-38,0,3.2,O,0);C(-20,-4,2.3,O,0);x.beginPath();x.arc(-28,3,5.5,.15,1.15);x.lineWidth=2.4;x.strokeStyle=O;x.stroke();},
igloo:()=>{E(0,2,36,28,'#e8f2ff');x.lineWidth=2.4;x.strokeStyle='#a8c8e0';x.beginPath();x.moveTo(-30,-2);x.lineTo(30,-2);x.stroke();x.beginPath();x.moveTo(-34,10);x.lineTo(34,10);x.stroke();E(0,18,14,16,'#e8f2ff');E(0,24,9,11,'#7a9bb8',3);},
workshop:()=>{R(-60,-6,120,68,'#e9584e',4,3);P([[-72,-4],[0,-62],[72,-4]],'#fff');x.lineWidth=3;x.strokeStyle=O;x.lineJoin='round';x.beginPath();x.moveTo(-72,-4);x.lineTo(0,-62);x.lineTo(72,-4);x.closePath();x.stroke();R(30,-68,18,28,'#c98d58',3,3);C(36,-78,8,'#fff',0);C(44,-84,10,'#fff',0);R(-14,22,28,40,'#7a4a2a',8,3);R(-48,8,22,22,'#ffd84a',4,3);R(26,8,22,22,'#ffd84a',4,3);R(-66,18,8,44,'#fff',3,3);R(-66,18,8,10,'#e9584e',0,0);R(-66,38,8,10,'#e9584e',0,0);R(58,18,8,44,'#fff',3,3);R(58,18,8,10,'#e9584e',0,0);R(58,38,8,10,'#e9584e',0,0);},
};

// ---- Farmyard ----
const fm={
chicken:()=>{E(0,4,12,10,'#fff');C(6,-4,8,'#fff');P([[10,-4],[20,-2],[10,1]],'#ffb13b',2);C(6,-6,2,O,0);P([[2,-10],[6,-18],[10,-10]],'#e9584e',2);E(-8,6,5,4,'#fff',2);R(-4,12,6,8,'#ffb13b',2,2);},
pig:()=>{E(0,4,16,12,'#ffb8d0');C(-16,0,9,'#ffb8d0');E(-22,1,5,4,'#ff9bd2');C(-24,0,1.4,O,0);C(-20,0,1.4,O,0);C(-16,-3,2,O,0);P([[-20,-8],[-18,-16],[-12,-6]],'#ffb8d0',2);P([[-12,-8],[-8,-16],[-6,-6]],'#ffb8d0',2);R(-8,14,6,8,'#ffb8d0',2,2);R(4,14,6,8,'#ffb8d0',2,2);x.lineWidth=2.5;x.strokeStyle=O;x.beginPath();x.arc(18,4,4,-.2,TAU-1.2);x.stroke();},
sheep:()=>{P([[-20,0],[-16,-12],[-4,-16],[10,-14],[20,-4],[20,8],[10,16],[-8,16],[-20,8]],'#fff');C(-16,2,8,'#2b2340');E(-16,3,5,4,'#ffd2a8',0);face(-16,2,.65);R(-8,14,5,10,O,2,2);R(6,14,5,10,O,2,2);},
farmer:person('#4a7be0',()=>{E(0,-12,11,3,'#e8c86e',2.5);R(-6,-19,12,8,'#e8c86e',3,2.5);}),
cow:()=>{R(-14,16,7,12,'#fff',2,2.5);R(8,16,7,12,'#fff',2,2.5);E(0,4,24,16,'#fff');C(-6,0,6,'#2b2340',0);C(10,8,5,'#2b2340',0);C(4,-4,4,'#2b2340',0);C(-26,0,12,'#fff');E(-32,4,8,6,'#ffb8d0',2);E(-22,-10,5,4,'#fff',2);E(-30,-10,5,4,'#fff',2);C(-28,-2,2,O,0);x.beginPath();x.arc(-30,6,4,.1,1);x.lineWidth=2;x.strokeStyle=O;x.stroke();},
hay:()=>{E(0,10,22,16,'#ffd84a');E(0,-2,16,12,'#ffd84a');E(0,-14,10,8,'#ffd84a');x.lineWidth=2;x.strokeStyle='#c4a056';x.beginPath();x.moveTo(-10,2);x.lineTo(-5,-8);x.moveTo(6,4);x.lineTo(10,-6);x.stroke();},
tractor:()=>{R(-20,-8,44,24,'#e9584e',5,3);R(-8,-22,24,16,'#e9584e',4,3);R(-4,-18,16,12,'#bfe8ff',3,2.5);R(-16,-20,6,14,'#c98d58',2,2.5);C(-14,20,14,O);C(-14,20,8,'#e6e8f2',2);C(22,22,8,O);C(22,22,4,'#e6e8f2',2);},
barn:()=>{R(-70,-8,140,78,'#e9584e',4,3);P([[-80,-6],[0,-68],[80,-6]],'#7a4a2a');R(-24,10,48,60,'#fff',4,3);x.lineWidth=4;x.strokeStyle='#e9584e';x.beginPath();x.moveTo(-20,14);x.lineTo(20,66);x.moveTo(20,14);x.lineTo(-20,66);x.stroke();C(0,-18,10,'#bfe8ff',3);},
};

// ---- Fairground ----
const fg={
balloon:()=>{E(0,-8,10,14,'#ff6b6b');P([[-3,6],[0,12],[3,6]],'#ff6b6b',2);x.lineWidth=2;x.strokeStyle=O;x.beginPath();x.moveTo(0,12);x.lineTo(0,26);x.stroke();},
candyfloss:()=>{C(-4,-8,12,'#ff9bd2');C(6,-6,11,'#ffb8d8');C(0,-16,10,'#ff9bd2');R(-2,0,4,20,'#f4ecd8',1,2.5);},
visitor:person('#4a7be0',()=>{R(-8,-16,16,5,'#ff6b6b',2,2);}),
dodgem:()=>{E(0,6,22,14,'#4a90e2');R(-16,-6,32,12,'#4a90e2',6,3);R(-8,-2,16,8,'#bfe8ff',3,2);C(-12,14,5,O,2);C(12,14,5,O,2);R(-1,-14,2,10,O,0,0);C(0,-16,4,'#ffd84a',2);},
stall:()=>{for(let i=0;i<4;i++)R(-22+i*11,2,11,28,i%2?'#ff6b6b':'#fff',0,0);R(-22,2,44,28,'rgba(0,0,0,0)',4,3);P([[-26,2],[0,-18],[26,2]],'#4a90e2');C(-6,-2,6,'#ff9bd2',2);C(8,0,5,'#ffb8d8',2);},
carousel:()=>{E(0,22,38,10,'#ffd84a');R(-3,-28,6,50,'#e6e8f2',2,3);P([[-40,-18],[0,-52],[40,-18]],'#ff6b6b');C(0,-54,5,'#ffd84a',2);x.lineWidth=2.5;x.strokeStyle=O;x.beginPath();x.moveTo(-20,-8);x.lineTo(-20,18);x.moveTo(20,-8);x.lineTo(20,18);x.stroke();E(-20,6,10,6,'#fff');C(-28,2,5,'#fff');R(-24,10,4,10,'#fff',2,2);E(20,6,10,6,'#ff9bd2');C(12,2,5,'#ff9bd2');R(16,10,4,10,'#ff9bd2',2,2);},
helter:()=>{P([[-16,44],[0,-48],[16,44]],'#fff');x.lineCap='round';x.lineWidth=8;x.strokeStyle='#e9584e';for(let i=0;i<6;i++){const y=34-i*14;x.beginPath();x.moveTo(-13,y);x.lineTo(13,y-9);x.stroke();}x.lineWidth=3;x.strokeStyle=O;x.lineJoin='round';x.beginPath();x.moveTo(-16,44);x.lineTo(0,-48);x.lineTo(16,44);x.closePath();x.stroke();E(22,40,16,7,'#fff');x.lineWidth=5;x.strokeStyle='#e9584e';x.beginPath();x.moveTo(10,36);x.quadraticCurveTo(24,40,30,36);x.stroke();P([[0,-48],[0,-64],[14,-55]],'#4a90e2',2);},
wheel:()=>{x.lineCap='round';x.lineWidth=6;x.strokeStyle=O;x.beginPath();x.moveTo(-4,8);x.lineTo(-40,72);x.stroke();x.beginPath();x.moveTo(4,8);x.lineTo(40,72);x.stroke();x.lineWidth=4;x.strokeStyle='#c98d58';x.beginPath();x.moveTo(-4,8);x.lineTo(-40,72);x.stroke();x.beginPath();x.moveTo(4,8);x.lineTo(40,72);x.stroke();x.beginPath();x.arc(0,0,50,0,TAU);x.lineWidth=7;x.strokeStyle=O;x.stroke();x.beginPath();x.arc(0,0,50,0,TAU);x.lineWidth=3.5;x.strokeStyle='#ffd84a';x.stroke();x.lineWidth=3;x.strokeStyle=O;for(let i=0;i<8;i++){const a=i*TAU/8;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*50,Math.sin(a)*50);x.stroke();}const cols=['#ff6b6b','#4a90e2','#7ee07a','#ffd84a','#ff9bd2','#a78bfa','#ffb13b','#4ac0e0'];for(let i=0;i<8;i++){const a=i*TAU/8-Math.PI/2;C(Math.cos(a)*50,Math.sin(a)*50,8,cols[i],2.5);}C(0,0,8,'#ffd84a');},
};
