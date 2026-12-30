// Width, height in millimetres, panel aspect, corner radius in normalized frame units
const bodies=[[77.6,163,2868/1320,67],[76.7,159.9,2796/1290,64],[78.1,160.8,2778/1284,60],[215.5,281.6,2752/2064,22],[72,152.8,2856/1280,62],[79,162.3,3120/1440,12],[165.8,254.3,1.6,20]]
const collections=[
 ['Prism','#622aeb','#ed4528','#007d83','#ba1fc5',1,'DM',79],
 ['Voyage','#1166ae','#c05439','#167578','#584ca6',1,'Manrope',74],
 ['Midnight','#131327','#1b1631','#071d28','#1a1426',1,'Space',76],
 ['Atelier','#f8e7cf','#e8d2de','#d6e7d5','#e7dbbe',0,'Playfair',70],
 ['Flux','#dfef4c','#ff7548','#9c8bf8','#52dcbb',0,'Oswald',86],
 ['Porcelain','#dce3f1','#fbe4db','#d6edea','#ece4ff',0,'Manrope',74],
 ['Solar','#ffbd48','#ffa693','#ffdb78','#f4ad81',0,'Space',74],
 ['Spectrum','#191128','#141831','#161d28','#210c2a',1,'DM',79],
 ['Botanica','#054837','#104751','#3c5633','#19384b',1,'Playfair',68],
 ['Kinetic','#ffecda','#d0deff','#ffdde7','#d8ffd8',0,'Oswald',86],
 ['Velvet','#3c1040','#510d28','#101e50','#052e44',1,'Playfair',68],
 ['Studio','#efedf2','#e6eaee','#eee7e3','#deded9',0,'Inter',73]
]
function art({c,w,h,s,color,photos,pic,rect,grad,circle,line,land,front=false}){
 const j=s.tone%4,id=s.theme-10
 const x=500,y=500*h/w
 c.save();c.scale(w/x,w/x)
 if(s.layout==='Bottom'&&!land){c.translate(0,y);c.scale(1,-1)}
 if(land&&s.layout==='Bottom'){c.translate(500,0);c.scale(-1,1)}
 const fill=(col)=>rect(0,0,x,y,0,col)
 const glow=(a,b,r,col)=>{let g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(a,b,r,g)}
 const el=(a,b,r,t,rot,col,n=0)=>{c.beginPath();c.ellipse(a,b,r,t,rot,0,Math.PI*2);if(n){c.strokeStyle=col;c.lineWidth=n;c.stroke()}else{c.fillStyle=col;c.fill()}}
 const path=(p,col,n=0)=>{let a=new Path2D(p);if(n){c.lineWidth=n;c.strokeStyle=col;c.stroke(a)}else{c.fillStyle=col;c.fill(a)}}
 function bubble(a,b,r,accent){
 c.save();c.translate(a,b);c.scale(r/100,r/100)
 let g=c.createRadialGradient(-28,-36,6,0,0,100)
 ;['#ffffff39','#ffffff0a','#ffffff05','#ffffff12','#24004d44','#ffffffb3'].forEach((col,i)=>g.addColorStop([0,.35,.62,.76,.93,1][i],col))
 circle(0,0,100,g);c.clip()
 glow(50,78,104,accent);glow(-67,5,68,'#e1f7ff9c');glow(-22,-81,61,'#ffffffa6');glow(72,-35,33,'#ffffff55')
 el(-38,-66,37,8,-.55,'#ffffffbb');el(44,70,34,4,-.52,'#ffffffb0');circle(58,-50,5,'#fff9');el(0,0,98,98,0,'#ffffff99',2)
 c.restore()}
 let a=['#ff88f6','#ffcf4e','#45ffd0','#ffa0cb'][j],b=['#2246f6','#f32e63','#0059a8','#5822f6'][j]
 if(front){
 if(id===0||id===5){if(!land&&s.layout==='Full device'){bubble(j%2?491:12,y*.88,58,a);bubble(j%2?454:46,y*.804,13,a)}}
 c.restore();return
 }
 if(id===0){
 fill(grad(0,0,445,y,color,b,color));glow(385,y*.38,450,a+'cc');glow(30,y*.64,332,a)
 c.save();c.translate(250,y*.68);c.rotate(-.48)
 for(let i=0;i<4;i++){let off=i*76;el(0,off,610,190,.04*i,grad(0,off-190,5,off+190,'#ffffff91',a+'80',b+'ad',color+'55'));el(0,off,610,190,.04*i,'#ffffff61',1.8)}
 c.restore()
 el(275,y*.59,392,y*.23,-.91,'#ffffff6b',1.6)
 bubble(land?483:(j%2?12:483),y*.326,land?23:62,a);bubble(j%2?469:30,y*.24,19,a);bubble(j%2?491:7,y*.202,7,a)
 }else if(id===1){
 const i=[1,5,13,7][j];pic(photos[i],0,0,500,y)
 fill(grad(0,0,land?335:0,land?0:y*.76,color,color+'ed',color+'38',color+'00'))
 if(!land){
 c.save();c.translate(0,y*.252);c.scale(1,Math.min(1,y/1040));c.setLineDash([6,6]);path('M-10 30 Q50 -35 86 2 C127 40 39 25 90 0 Q172 -32 255 3 T429 -9','#fffd',2);c.setLineDash([])
 c.translate(427,-8);c.rotate(-.42);path('M-24 0 L-30 -10 L-26 -10 L-17 -4 L-4 -4 L-13 -28 L-7 -28 L6 -4 Q42 0 6 4 L-7 28 L-13 28 L-4 4 L-17 4 L-26 10 L-30 10Z','#fff');c.restore()}
 }else if(id===2){
 fill(color);let v=['#995aff','#f777bf','#39e2fd','#fda575'][j]
 glow(270,y*.63,430,v+'a8')
 for(let i=0;i<28;i++)el(land?355:250,y*.633,175+i*6,220+i*9,.5+i*.054,grad(0,0,450,y,v+'00',v,'#fff7',v+'16'),1.3)
 glow(80,y*.38,80,v+'94')
 }else if(id===3){
 fill(color);let v=['#e36643','#a1486d','#1c9173','#ae6a33'][j]
 rect(24,y*.294,452,y,226,v);for(let i=0;i<7;i++)rect(30+i*7,y*.3+i*7,440-i*14,y,220-i*7,'#fff8',1)
 circle(450,y*.31,54,'#ffbe51');el(30,y*.8,180,300,.6,'#172d38')
 }else if(id===4){
 fill(color)
 c.save();c.translate(250,y*.68);c.rotate(-.42)
 for(let i=0;i<8;i++)rect(-600,98*i-220,1240,62,30,'#10121c')
 c.restore();for(let i=0;i<20;i++)for(let u=0;u<8;u++)circle(398+u*15,y*.27+i*13,3,'#15152d')
 }else if(id===5){
 fill(grad(0,0,500,y,'#fff',color,'#fff'));glow(450,y*.33,490,color)
 for(let i=0;i<6;i++)el(240,y*.9,520-i*44,y*.6-i*30,.56,grad(10,y*.32,405,y*.93, '#ffffffd9',color,'#ffffffb3'))
 bubble(482,y*.29,78,'#91bfff');bubble(6,y*.47,58,'#a192fa')
 }else if(id===6){
 fill(grad(0,0,0,y,'#fff2d1',color,'#fe8065'));circle(250,y*.57,234,'#fff6bd')
 for(let i=0;i<8;i++){c.save();c.translate(0,y*(.39+i*.073));c.scale(1,y/1000)
 path('M-2 '+(i%2?120:0)+' Q105 -20 264 104 T502 12 V1000 H-2Z',['#ffb740','#f59632','#ff7138','#ed4934','#db3854','#962959','#5e2456','#251e47'][i]);c.restore()}
 }else if(id===7){
 fill(color)
 c.save();c.translate(250,y*.68);c.rotate(.55)
 for(let i=0;i<55;i++){
 el(20,0,215+i*3,360,i*.004,grad(-120,-340,240,340,'#3028ff','#57e2ff','#ff39cd','#ffaf44','#fedfa2'),3.4)}
 c.restore();glow(80,y*.43,180,'#6f36febb');glow(450,y*.72,180,'#fd239480')
 }else if(id===8){
 fill(color);glow(250,y*.5,340,'#abeb7980')
 for(let k=0;k<6;k++){c.save();c.translate(k%2?519:-19,y*(.34+Math.floor(k/2)*.29));c.rotate(k%2?2.8:.27)
 for(let i=-4;i<=4;i++){c.save();c.rotate(i*.32);el(90,0,102,26,0,grad(0,-25,0,28,'#cce9aeaa','#679a70','#154033'));line([[0,0],[184,0]],'#fffffe55',1);c.restore()}c.restore()}
 }else if(id===9){
 fill(color)
 for(let i=0;i<32;i++)for(let u=0;u<12;u++){let v=45*i+y*.305+32*Math.sin(u*.7);if((u+i)%2)rect(45*u,v,45,45,0,['#f64b21','#4f55f1','#ff5b95','#127457'][j])}
 circle(456,y*.32,64,'#ffea4a');circle(35,y*.67,76,'#282433')
 }else if(id===10){
 fill(color);for(let i=0;i<7;i++){c.save();c.translate(250,y*.72);c.rotate(i*.38);el(0,0,186,y*.58,0,grad(-188,0,184,0,'#ffbe85',color,'#1c001e',color,'#ffddb6'));c.restore()}
 fill(grad(0,0,0,y*.55,color,color+'dd',color+'00'))
 }else{
 fill(color);for(let i=0;i<6;i++){c.save();c.translate(200,y*.6+132*i);c.rotate(-.45);rect(-640,-155,1230,180,0,grad(0,-155,0,25,'#fff',color,'#11132044'));c.restore()}
 }
 // Reserve a quiet field for copy in each orientation.
 if(s.layout!=='Image only'){
 if(land){
 if(id===4||id===9){
 c.beginPath();c.moveTo(0,0);c.lineTo(211,0);c.lineTo(189,y);c.lineTo(0,y);c.closePath();c.fillStyle=color;c.fill()
 }else{
 fill(grad(0,0,245,0,color,color+'fa',color+'ed',color+'00'))
 }
 }else if([2,3,4,5,6,7,8,9,10,11].includes(id)){
 fill(grad(0,0,0,y*.317,color,color,color+'fd',color+'eb',color+'00'))
 }
 }
 c.restore()
}
// Fine surface details and highlights in normalized canvas coordinates.
function finishBackdrop({c,w,h,s,color,land,grad,rect,circle}){
 const id=s.theme,variant=s.tone%4
 const palette=themes[id],a=palette[1+(variant%4)],b=palette[1+((variant+1)%4)],hi=palette[1+((variant+2)%4)]
 c.save()
 if(s.layout==='Bottom'){if(land){c.translate(w,0);c.scale(-1,1)}else{c.translate(0,h);c.scale(1,-1)}}
 const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g)}
 const ring=(x,y,rx,ry,col,width=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 const leaf=(x,y,rot,scale,col)=>{c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,scale*.58,scale*.2,0,0,Math.PI*2);c.fillStyle=col;c.fill();c.beginPath();c.moveTo(-scale*.49,0);c.quadraticCurveTo(0,-scale*.02,scale*.49,0);c.strokeStyle='#ffffff74';c.lineWidth=Math.max(1,scale*.025);c.stroke();c.restore()}
 const star=(x,y,r,col)=>{c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.1,y-r*.1,x+r,y);c.quadraticCurveTo(x+r*.1,y+r*.1,x,y+r);c.quadraticCurveTo(x-r*.1,y+r*.1,x-r,y);c.quadraticCurveTo(x-r*.1,y-r*.1,x,y-r);c.fillStyle=col;c.fill()}
 if(id<10){
  switch(id){
  case 0: // Sorbet: translucent candy glass and tiny glints.
   glow(w*.78,h*.68,w*.42,a+'60');glow(w*.18,h*.54,w*.34,b+'48')
   for(let i=0;i<13;i++){let x=w*((i*37%97)/100),y=h*(.42+(i*29%54)/100),r=8+(i*11%23);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=i%2?a+'27':b+'24';c.fill();c.strokeStyle='#ffffff8c';c.lineWidth=1.2;c.stroke();star(x-r*.25,y-r*.27,Math.max(2,r*.12),'#ffffffb8')}
   break
  case 1: // Glacier: faceted ice planes and measured contour rings.
   glow(w*.78,h*.69,w*.48,'#d7fbff75');for(let i=0;i<7;i++){let x=w*(.56+i*.075),y=h*.74;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.15,y-h*(.13+i*.018));c.lineTo(x+w*.27,y+h*.15);c.strokeStyle=i%2?'#ffffff70':a+'67';c.lineWidth=1.2;c.stroke()}for(let i=0;i<5;i++)ring(w*.8,h*.77,40+i*28,27+i*19,'#ffffff65',1.1)
   break
  case 2: // Noir: restrained metallic edges and studio glints.
   rect(w*.045,h*.385,w*.91,h*.56,0,'#ffffff10',1);rect(w*.065,h*.41,w*.87,h*.51,0,a+'16',1);for(let i=0;i<8;i++){let x=w*(.12+i*.11);rect(x,h*.91,1.3,h*.035,0,'#ffffff49')}star(w*.86,h*.43,8,'#ffffffc9');star(w*.16,h*.83,5,a+'dd')
   break
  case 3: // Sunrise: a sun disc over layered horizon bands.
   glow(w*.78,h*.54,w*.39,'#fff0b362');c.save();c.beginPath();c.rect(0,h*.42,w,h*.55);c.clip();for(let i=0;i<7;i++){let y=h*(.56+i*.061);c.beginPath();c.moveTo(-w*.08,y);c.bezierCurveTo(w*.23,y-h*.09,w*.67,y+h*.1,w*1.1,y-h*.025);c.strokeStyle=i%2?a+'70':b+'68';c.lineWidth=3+i%3;c.stroke()}c.restore();ring(w*.78,h*.55,w*.105,w*.105,'#fff4d995',1.3)
   break
  case 4: // Botanical: fine branches and paired leaves.
   c.save();c.strokeStyle='#e8f1d18a';c.lineWidth=2;for(let branch=0;branch<3;branch++){let x=w*(.73+branch*.07),y=h*.96;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-w*.05,y-h*.17,x+w*.12,y-h*.27,x+w*.08,y-h*.48);c.stroke();for(let n=0;n<5;n++){let yy=y-h*(.09+n*.069),xx=x+w*(n%2?.07:-.055);leaf(xx,yy,n%2?.75:-.75,19+n%3*4,n%2?a+'9c':b+'95')}}c.restore()
   break
  case 5: // Paper: warm print grain and taped editorial corners.
   if(!finishBackdrop.paper){const noise=document.createElement('canvas');noise.width=noise.height=192;const g=noise.getContext('2d'),tile=g.createImageData(192,192);let v=238;for(let i=0;i<tile.data.length;i+=4){v=(v*16807)%2147483647;tile.data[i]=tile.data[i+1]=tile.data[i+2]=v%256;tile.data[i+3]=22}g.putImageData(tile,0,0);finishBackdrop.paper=noise}c.save();c.globalAlpha=.8;c.fillStyle=c.createPattern(finishBackdrop.paper,'repeat');c.fillRect(0,0,w,h);c.restore();rect(w*.13,h*.39,w*.18,9,3,'#ffffff80');rect(w*.7,h*.92,w*.15,8,3,a+'55');for(let i=0;i<5;i++){let x=w*(.18+i*.14);c.beginPath();c.moveTo(x,h*.53);c.lineTo(x+w*.035,h*.49);c.strokeStyle=b+'66';c.lineWidth=1;c.stroke()}
   break
  case 6: // Electric: circuit traces with deliberate node lights.
   glow(w*.75,h*.71,w*.43,a+'50');for(let i=0;i<8;i++){let x=w*(.61+i*.045),y=h*(.48+i%3*.11);c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.1,y);c.lineTo(x+w*.16,y+h*.07);c.lineTo(x+w*.28,y+h*.07);c.strokeStyle=i%2?a+'9a':b+'8a';c.lineWidth=1.4;c.stroke();circle(x+w*.28,y+h*.07,2.5,'#ffffffba')}for(let i=0;i<5;i++){let y=h*(.57+i*.07);rect(w*.06,y,w*.08+(i%3)*8,1,0,'#ffffff32')}
   break
  case 7: // Lagoon: layered tidal curves and refracted bubbles.
   glow(w*.76,h*.72,w*.47,'#e4ffff68');for(let i=0;i<9;i++){let y=h*(.53+i*.045);c.beginPath();c.moveTo(-w*.05,y);c.bezierCurveTo(w*.25,y-h*.12,w*.65,y+h*.1,w*1.05,y-h*.035);c.strokeStyle=i%2?'#ffffff76':a+'78';c.lineWidth=i===4?2.4:1.1;c.stroke()}for(let i=0;i<6;i++){let x=w*(.57+i*.07),y=h*(.48+(i%2)*.2);ring(x,y,6+i%3*3,6+i%3*3,'#ffffff70',1)}
   break
  case 8: // Candy: glossy rounded confetti in a loose diagonal drift.
   glow(w*.8,h*.71,w*.42,a+'55');for(let i=0;i<17;i++){let x=w*((i*41%96)/100),y=h*(.43+(i*23%52)/100),r=7+(i*7%12);c.save();c.translate(x,y);c.rotate((i%2?1:-1)*.55);c.beginPath();c.roundRect(-r,-r*.58,r*2,r*1.16,r*.55);c.fillStyle=i%2?a+'6e':b+'6e';c.fill();c.strokeStyle='#ffffffa8';c.lineWidth=1;c.stroke();c.restore()}
   break
  default: // Gallery: crisp mounting guides and color swatches.
   rect(w*.065,h*.385,w*.87,h*.54,0,'#ffffff25',1);rect(w*.08,h*.4,w*.84,h*.51,0,a+'18',1);for(let i=0;i<4;i++){let x=w*(.15+i*.075);rect(x,h*.89,w*.045,h*.012,2,[a,b,hi,color][i]+'bb')}for(let i=0;i<4;i++){let x=w*(.78+i%2*.055),y=h*(.51+Math.floor(i/2)*.055);circle(x,y,2,'#252a3488')}
  }
 }else{
 const deep=themes[id][5]
 if(deep){rect(0,0,w,h,0,grad(0,0,land?w*.47:0,land?0:h*.45,'#0b062532','#11042013','#0a042000'))}
 if([10,12,15,17].includes(id)){
 const gl=c.createRadialGradient(w*.23,h*.6,0,w*.23,h*.6,w*.65);gl.addColorStop(0,'#ffffff32');gl.addColorStop(1,'#ffffff00')
 rect(0,0,w,h,0,gl)
  // Each studio theme gets a small signature finish, so adjacent cards read as a designed family rather than one shared effect.
  switch(id){
   case 10: for(let i=0;i<5;i++)ring(w*.76,h*.73,34+i*18,34+i*18,i%2?a+'70':b+'60',1);star(w*.17,h*.78,7,'#ffffffcc');break
   case 11: for(let i=0;i<6;i++){let y=h*(.38+i*.085);rect(w*.08,y,w*.84,1,0,'#ffffff35')}circle(w*.84,h*.83,4,'#ffffffbd');break
   case 12: for(let i=0;i<24;i++){let x=w*((i*37%97)/100),y=h*(.4+(i*23%55)/100);circle(x,y,i%5===0?2.4:1.2,'#d9d5ffb8')}ring(w*.78,h*.7,w*.12,w*.12,'#c6bbff75',1);break
   case 13: rect(w*.09,h*.4,w*.82,h*.5,0,'#ffffff20',1);for(let i=0;i<4;i++){let x=w*(.15+i*.07);rect(x,h*.88,w*.035,h*.006,1,a+'88')}break
   case 14: for(let i=0;i<7;i++){let y=h*(.53+i*.052);c.beginPath();c.moveTo(-w*.08,y);c.bezierCurveTo(w*.26,y-h*.08,w*.62,y+h*.12,w*1.08,y-h*.03);c.strokeStyle=i%2?a+'80':b+'78';c.lineWidth=1.4;c.stroke()}break
   case 15: for(let i=0;i<5;i++){let x=w*(.62+i*.05);c.beginPath();c.moveTo(x,h*.46);c.lineTo(x+w*.11,h*.56);c.lineTo(x+w*.02,h*.82);c.strokeStyle='#ffffff63';c.lineWidth=1;c.stroke()}break
   case 16: glow(w*.76,h*.58,w*.34,'#fff0b05c');for(let i=0;i<9;i++){let x=w*(.76+i*.025),y=h*.59;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.04,y+h*(i-4)*.045);c.strokeStyle='#fff7d17c';c.lineWidth=1;c.stroke()}break
   case 17: for(let i=0;i<28;i++){let x=w*((i*67%97)/100),y=h*(.42+(i*19%52)/100);circle(x,y,i%3+1.2,['#f0a6ffb8','#8edffff0','#ffa4c9b8'][i%3])}break
   case 18: for(let i=0;i<5;i++){let x=w*(.68+i*.06),y=h*(.52+i*.075);c.save();c.translate(x,y);c.rotate(-.7);c.beginPath();c.ellipse(0,0,w*.035,h*.012,0,0,Math.PI*2);c.fillStyle=i%2?a+'a0':b+'a0';c.fill();c.restore()}break
   case 19: for(let i=0;i<9;i++){let y=h*(.48+i*.045);c.beginPath();c.moveTo(w*.61,y);c.lineTo(w*(.81+i%3*.04),y-h*.018);c.strokeStyle=i%2?a+'b0':b+'a0';c.lineWidth=1.4;c.stroke()}break
   case 20: for(let i=0;i<7;i++){let x=w*(.66+i*.045);c.beginPath();c.moveTo(x,h*.48);c.bezierCurveTo(x-w*.1,h*.64,x+w*.08,h*.8,x-w*.03,h*.97);c.strokeStyle=i%2?'#ffffff55':a+'68';c.lineWidth=2;c.stroke()}break
   case 21: rect(w*.075,h*.39,w*.85,h*.53,0,'#20212a0a',1);for(let i=0;i<7;i++){let x=w*(.12+i*.12);rect(x,h*.89,1,h*.035,0,'#20212a55')}break
  }
 }
 if([11,13,16,18,20,21].includes(id)){
 if(!finishBackdrop.paper){
 const noise=document.createElement('canvas');noise.width=noise.height=192
 let g=noise.getContext('2d'),tile=g.createImageData(192,192),v=238
 for(let i=0;i<tile.data.length;i+=4){v=(v*16807)%2147483647;tile.data[i]=tile.data[i+1]=tile.data[i+2]=v%256;tile.data[i+3]=14}
 g.putImageData(tile,0,0);finishBackdrop.paper=noise
 }
 c.scale(.66,.66);c.fillStyle=c.createPattern(finishBackdrop.paper,'repeat');c.fillRect(0,0,w/.66,h/.66)
 }
 }
 c.restore()
}
