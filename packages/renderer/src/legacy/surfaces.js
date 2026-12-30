// All dimensions are relative to the store artwork. One seeded recipe drives thumbnails, editing and export.
const recipes=[
 ['Riviera','Tides','cdf6ff 0085bb 52ebcd',-14,78,9],
 ['Glacier','Prism','071728 2acbff 4850ce',23,76,6],
 ['Apricot','Bloom','fff1db ff7735 ffbd97',-22,90,17],
 ['Afterglow','Veil','170e2c fa5983 8253ff',36,87,10],
 ['Cypress','Atlas','e5ead1 286857 9cb273',-20,78,16],
 ['Cobalt','Strata','07154b 245dff 61e4fc',18,92,6],
 ['Petal','Pleats','fff1ed fa9ab6 f5c280',-20,84,10],
 ['Orbit','Eclipse','120e15 d47846 ffd695',-15,88,12],
 ['Verdant','Tides','062b2b 02a482 c4fb9f',23,85,8],
 ['Solstice','Strata','fff2cc ea5d3d fcb545',-29,92,13],
 ['Pearl','Veil','ebeff7 87adcf e7bac6',-41,85,8],
 ['Voltage','Prism','170739 b655ff 364df8',-35,92,3],
 ['Onyx','Pleats','101116 393f50 879bb0',30,87,7],
 ['Moss','Bloom','14291d 93bd53 118d74',15,84,19],
 ['Dune','Atlas','f5e4cc b16536 e7ae74',23,77,14],
 ['Lunar','Eclipse','081230 225ae7 84dffb',31,96,6],
 ['Ceramic','Grid','f1f2f0 6a83ae 98d4e5',0,65,4],
 ['Blueprint','Grid','0a2252 3970f1 4deaf0',-12,82,5],
 ['Kiwi','Strata','efffb6 a3ce36 0a774f',24,88,7],
 ['Ink','Tides','181b22 64728c c3c5d1',-11,83,14],
 ['Oat','Pleats','f8f3ea c4a981 f8dba1',21,68,16],
 ['Laguna','Bloom','d4fbef 26addb 52d593',0,88,13],
 ['Poppy','Prism','3a0b14 f0444e ff9247',15,88,11],
 ['Sakura','Eclipse','fcedf3 e55c97 ffba69',-18,88,9]
].map(([name,kind,palette,angle,power,grain],seed)=>({name,kind,colors:palette.split(' ').map(x=>'#'+x),angle,power,grain,seed,scale:100,spread:true}))
const patterns=[...new Set(recipes.map(r=>r.kind)),'Mesh','Solid','Tracks','Pools','Groove']
const validSurface=r=>r&&patterns.includes(r.kind)&&Array.isArray(r.colors)&&r.colors.length===3&&r.colors.every(x=>/^#[a-f0-9]{6}$/i.test(x))&&['seed','scale','angle','grain','power'].every(k=>Number.isFinite(r[k]))
let noiseTile
function grainLayer(c,w,h,intensity){
 if(!intensity)return
 if(!noiseTile){
 noiseTile=document.createElement('canvas');noiseTile.width=noiseTile.height=256
 const g=noiseTile.getContext('2d'),pixels=g.createImageData(256,256)
 let seed=157
 for(let i=0;i<pixels.data.length;i+=4){seed=Math.imul(seed,1664525)+1013904223|0;pixels.data.fill(seed>>>24,i,i+3);pixels.data[i+3]=255}
 g.putImageData(pixels,0,0)
 }
 c.save();c.globalAlpha=intensity/240;c.scale(.85,.85);c.fillStyle=c.createPattern(noiseTile,'repeat');c.fillRect(0,0,w/.85,h/.85);c.restore()
}
function surface(c,w,h,r,slot=0,bottom=false,land=false){
 if(!validSurface(r))return
 const [base,a,b]=r.colors,pi=Math.PI,t=pi*2,phase=(r.seed%10000)*1.337+(r.spread?slot*1.74:0),dark=bestInk(base)==='#ffffff'
 const fill=v=>{c.fillStyle=v;c.fill()},stripe=(v,n)=>{c.lineWidth=n;c.strokeStyle=v;c.stroke()}
 const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const linear=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors)
 const glow=(x,y,r,col)=>{const g=stops(c.createRadialGradient(x,y,0,x,y,r),[col,col+'88',col+'00']);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 c.save();c.fillStyle=base;c.fillRect(0,0,w,h)
 c.save();c.globalAlpha=clamp(r.power,0,100)/100
 const unit=Math.min(w,h)/500*clamp(r.scale,35,230)/100
 c.translate(w*(land?(bottom?.35:.65):.5),h*(land?.5:bottom?.38:.62))
 c.scale(unit,unit);c.rotate(r.angle*pi/180)
 const dx=90*Math.sin(phase),dy=90*Math.cos(phase)
 if(r.kind!=='Solid'){
 glow(-225+dx,-140,495,a);glow(240+dx,220+dy,535,b)
 }
 c.translate(dx*.6,dy*.6)
 switch(r.kind){
 // Free collections. Keep the title area clear with the shared contrast fade below.
 case 'Tracks':{
  for(let j=0;j<5;j++){
   const y=-440+j*225
   c.beginPath();c.moveTo(-780,y+340);c.bezierCurveTo(-180,y+320,-230,y+20,140,y+20);c.lineTo(780,y+20)
   stripe(j%2?a:b,125)
   for(let n=-2;n<=2;n++) {c.save();c.translate(0,n*18)
    c.beginPath();c.moveTo(-780,y+340);c.bezierCurveTo(-180,y+320,-230,y+20,140,y+20);c.lineTo(780,y+20);stripe(base+'ab',2);c.restore()}
  }break}
 case 'Pools':{
  for(let j=0;j<6;j++){
   c.save();c.translate((j%2?1:-1)*(228+dx*.3),Math.floor(j/2)*320-365+j%2*128)
   c.rotate(.48*Math.sin(phase+j))
   c.beginPath();c.moveTo(-174,-60);c.bezierCurveTo(-156,-236,195,-227,190,-34)
   c.bezierCurveTo(180,122,100,106,38,167);c.bezierCurveTo(-45,252,-203,113,-174,-60)
   fill(linear(-90,-190,90,165,j%3?b:a,j%3?a:b));c.scale(1.09,1.09)
   c.beginPath();c.arc(0,0,177,.5,4.8);stripe('#ffffffac',2);c.restore()
  }break}
 case 'Groove':{
  for(let j=0;j<4;j++){
   const x=j%2?238:-240,y=j*249-398
   c.beginPath();c.arc(x,y,178,0,t);fill(j%2?a:b)
   for(let m=0;m<8;m++){c.beginPath();c.arc(x,y,65+m*13,0,t);stripe(base+'9c',2)}
   c.beginPath();c.arc(x,y,52,0,t);fill(base)
   c.beginPath();c.arc(x,y,10,0,t);fill(j%2?b:a)
  }break}
 case 'Tides':case 'Atlas':{
 const contour=r.kind==='Atlas'
 for(let i=0;i<74;i++){
 const y=-510+i*15
 c.beginPath();c.moveTo(-1300,y)
 for(let x=-1300;x<=1300;x+=7)c.lineTo(x,y+Math.sin(x*.005+phase+i*.043)*112+Math.sin(x*.01-i*.068)*47)
 if(!contour&&i%12===0){c.lineTo(1300,1300);c.lineTo(-1300,1300);c.closePath();fill(linear(0,y-90,0,y+235,i%24?a:b,base+'20'))}
 stripe(contour?base+'b0':'#ffffff58',contour?1.5:.75)
 }break}
 case 'Bloom':case 'Veil':{
 for(let i=0;i<10;i++){
 c.save();c.rotate(i*.71+phase*.28);c.translate(170,0);c.scale(1,r.kind==='Bloom'?.72:.26)
 glow(0,0,300,i%3?i%2?a:b:base);c.restore()
 }
 if(r.kind==='Veil')for(let j=0;j<4;j++){
 c.rotate(.64);c.beginPath();c.moveTo(-640,-210);c.bezierCurveTo(-125,395,25,-440,590,105);c.lineTo(600,700);c.lineTo(-640,700);c.closePath()
 fill(linear(0,-100,0,180,'#ffffff75','#ffffff10',a+'00'));stripe('#ffffff60',1)
 }break}
 case 'Prism':case 'Pleats':{
 const prism=r.kind==='Prism'
 for(let i=-22;i<22;i++){
 const x=i*(prism?79:36),y=Math.sin(i*.63+phase)*155,step=prism?79:36
 c.beginPath();c.moveTo(x,-1400);c.lineTo(x+step,-1400);c.lineTo(x+step,1400);c.lineTo(x,1400);c.closePath()
 fill(linear(x,0,x+step,0,base+'85',base+'12','#ffffff40'))
 c.beginPath();c.moveTo(x,y-116);c.lineTo(x+step,y-50);c.lineTo(x+step,900);c.lineTo(x,900);c.closePath()
 fill(linear(x,y-100,x+step,y+350,i%2?a:b,base+'30',a+'00'))
 stripe('#ffffff25',.8)
 }break}
 case 'Strata':{
 for(let i=0;i<9;i++){
 const y=i*99-353
 c.beginPath();c.moveTo(-1200,y);c.bezierCurveTo(-110,y-240,60+dx,y+210,1200,y-240);c.lineTo(1200,1400);c.lineTo(-1200,1400);c.closePath()
 fill(linear(-350,y,380,y+115,...(i%2?[base,a,b]:[b,a,base])));stripe('#ffffff68',1)
 }break}
 case 'Grid':{
 for(let i=-15;i<=15;i++)for(let j=-18;j<=18;j++){
 const x=i*48,y=j*48
 c.beginPath();c.roundRect(x,y,44,44,10)
 fill((i+j)%3===0?base+'4d':'#ffffff19');stripe('#ffffff65',1)
 if((i*7+j*3+Math.round(phase))%19===0){c.fillStyle=b;c.fillRect(x+19,y+21,8,1);c.fillRect(x+22,y+18,1,8)}
 }break}
 case 'Eclipse':{
 for(let i=0;i<8;i++){
 const rr=565-i*47
 c.beginPath();c.arc(0,0,rr,0,t);fill(stops(c.createRadialGradient(0,0,rr*.65,0,0,rr),[base,base,i%2?a:b]))
 stripe('#ffffff52',1);c.translate(5,-12)
 }break}
 }
 c.restore()
 if(r.kind!=='Solid'){
 const g=land?linear(bottom?w:0,0,bottom?w*.45:w*.55,0,base,base+'e8',base+'00'):linear(0,bottom?h:0,0,h*(bottom?.59:.41),base,base+'ed',base+'00')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 grainLayer(c,w,h,clamp(r.grain,0,60));c.restore()
}
